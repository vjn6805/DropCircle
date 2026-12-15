import JSZip from "jszip";
import { requireSupabase } from "./supabase";
import { config } from "../lib/config";
import { checkUploadFile, safeExternalUrl } from "../lib/validation";
import { loadLocalRooms, saveLocalRooms, type LocalRoom } from "./rooms";

export interface RoomItem {
  id: string;
  kind: "file" | "link" | "note";
  title: string;
  body: string | null;
  url: string | null;
  storagePath: string | null;
  mimeType: string | null;
  sizeBytes: number;
  authorName: string;
  authorUserId: string;
  createdAt: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
}

export async function usedStorageBytes(roomId: string): Promise<number> {
  if (config.mode === "local") {
    const room = loadLocalRooms().find((r) => r.id === roomId);
    if (!room) return 0;
    return (room.items as RoomItem[]).filter((i) => i.kind === "file").reduce((sum, i) => sum + i.sizeBytes, 0);
  }
  const { data } = await requireSupabase()
    .from("room_items")
    .select("size_bytes")
    .eq("room_id", roomId)
    .eq("kind", "file")
    .is("deleted_at", null);
  return (data ?? []).reduce((sum: number, row: { size_bytes: number }) => sum + row.size_bytes, 0);
}

export async function uploadFile(
  roomId: string,
  file: File,
  authorName: string,
  authorUserId: string,
  maxFileBytes: number,
  maxStorageBytes: number,
  onProgress?: (p: UploadProgress) => void,
): Promise<RoomItem> {
  const typeError = checkUploadFile(file, maxFileBytes);
  if (typeError) throw new Error(typeError);
  const used = await usedStorageBytes(roomId);
  if (used + file.size > maxStorageBytes) {
    throw new Error("This Circle does not have enough storage left for that file.");
  }

  const extension = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  const safeName = extension ? `file.${extension}` : "file";
  const storagePath = `${roomId}/${authorUserId}/${crypto.randomUUID()}-${safeName}`;

  if (config.mode === "local") {
    const reader = new FileReader();
    await new Promise<void>((resolve, reject) => {
      reader.onload = () => resolve();
      reader.onerror = () => reject(new Error("Could not read that file."));
      reader.readAsDataURL(file);
    });
    const dataUrl = String(reader.result ?? "");
    const room = loadLocalRooms().find((r) => r.id === roomId) as LocalRoom | undefined;
    if (!room) throw new Error("Circle not found.");
    const item: RoomItem & { dataUrl?: string } = {
      id: crypto.randomUUID(),
      kind: "file",
      title: file.name,
      body: null,
      url: null,
      storagePath: dataUrl,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      authorName,
      authorUserId,
      createdAt: new Date().toISOString(),
    };
    (room.items as Array<RoomItem & { dataUrl?: string }>).unshift(item);
    saveLocalRooms(loadLocalRooms().map((r) => (r.id === roomId ? room : r)));
    onProgress?.({ loaded: file.size, total: file.size });
    return item;
  }

  const client = requireSupabase();
  const { error } = await client.storage.from("room-files").upload(storagePath, file, {
    contentType: file.type || "application/octet-stream",
    upsert: false,
  });
  if (error) throw new Error(error.message || "Upload failed. Please try again.");
  onProgress?.({ loaded: file.size, total: file.size });

  const { data, error: insertError } = await client
    .from("room_items")
    .insert({
      room_id: roomId,
      kind: "file",
      author_user_id: authorUserId,
      author_name: authorName,
      title: file.name,
      storage_path: storagePath,
      mime_type: file.type || "application/octet-stream",
      size_bytes: file.size,
    })
    .select("*")
    .single();
  if (insertError || !data) {
    await client.storage.from("room-files").remove([storagePath]);
    throw new Error("The file uploaded but could not be added to the room.");
  }
  return toItem(data);
}

export async function addLinkItem(roomId: string, title: string, url: string, authorName: string, authorUserId: string): Promise<RoomItem> {
  const safeUrl = safeExternalUrl(url);
  if (!safeUrl) throw new Error("Enter a valid web address.");
  if (config.mode === "local") {
    const room = loadLocalRooms().find((r) => r.id === roomId) as LocalRoom | undefined;
    if (!room) throw new Error("Circle not found.");
    const item: RoomItem = {
      id: crypto.randomUUID(), kind: "link", title: title.trim(), body: null, url: safeUrl,
      storagePath: null, mimeType: null, sizeBytes: 0, authorName, authorUserId, createdAt: new Date().toISOString(),
    };
    (room.items as RoomItem[]).unshift(item);
    saveLocalRooms(loadLocalRooms().map((r) => (r.id === roomId ? room : r)));
    return item;
  }
  const { data, error } = await requireSupabase()
    .from("room_items")
    .insert({ room_id: roomId, kind: "link", author_user_id: authorUserId, author_name: authorName, title: title.trim(), url: safeUrl })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not add the link.");
  return toItem(data);
}

export async function addNoteItem(roomId: string, body: string, authorName: string, authorUserId: string): Promise<RoomItem> {
  const text = body.trim();
  if (!text) throw new Error("Write the note first.");
  if (config.mode === "local") {
    const room = loadLocalRooms().find((r) => r.id === roomId) as LocalRoom | undefined;
    if (!room) throw new Error("Circle not found.");
    const item: RoomItem = {
      id: crypto.randomUUID(), kind: "note", title: text.slice(0, 80), body: text, url: null,
      storagePath: null, mimeType: null, sizeBytes: 0, authorName, authorUserId, createdAt: new Date().toISOString(),
    };
    (room.items as RoomItem[]).unshift(item);
    saveLocalRooms(loadLocalRooms().map((r) => (r.id === roomId ? room : r)));
    return item;
  }
  const { data, error } = await requireSupabase()
    .from("room_items")
    .insert({ room_id: roomId, kind: "note", author_user_id: authorUserId, author_name: authorName, title: text.slice(0, 80), body: text })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not add the note.");
  return toItem(data);
}

export async function fetchItems(roomId: string): Promise<RoomItem[]> {
  if (config.mode === "local") {
    const room = loadLocalRooms().find((r) => r.id === roomId);
    return room ? ((room.items as RoomItem[]).slice().reverse()) : [];
  }
  const { data } = await requireSupabase()
    .from("room_items")
    .select("*")
    .eq("room_id", roomId)
    .is("deleted_at", null)
    .order("created_at", { ascending: true });
  return (data ?? []).map(toItem);
}

export async function deleteItem(item: RoomItem): Promise<void> {
  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    const room = rooms.find((r) => (r.items as RoomItem[]).some((i) => i.id === item.id));
    if (room) {
      room.items = (room.items as RoomItem[]).filter((i) => i.id !== item.id);
      saveLocalRooms(rooms);
    }
    return;
  }
  if (item.kind === "file" && item.storagePath) {
    await requireSupabase().storage.from("room-files").remove([item.storagePath]);
  }
  await requireSupabase().from("room_items").delete().eq("id", item.id);
}

export async function downloadItem(item: RoomItem): Promise<void> {
  if (item.kind === "link" && item.url) {
    window.open(item.url, "_blank", "noopener,noreferrer");
    return;
  }
  if (config.mode === "local") {
    if (!item.storagePath) return;
    const anchor = document.createElement("a");
    anchor.href = item.storagePath;
    anchor.download = item.title;
    anchor.click();
    return;
  }
  if (!item.storagePath) return;
  const { data, error } = await requireSupabase().storage.from("room-files").createSignedUrl(item.storagePath, 300);
  if (error || !data?.signedUrl) throw new Error("Download link could not be created.");
  const anchor = document.createElement("a");
  anchor.href = data.signedUrl;
  anchor.download = item.title;
  anchor.target = "_blank";
  anchor.rel = "noopener";
  anchor.click();
}

export async function downloadEverything(_roomId: string, roomName: string, items: RoomItem[]): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder(roomName.replace(/[^\w\- ]/g, "").trim() || "circle")!;
  const lines: string[] = [`DropCircle export — ${roomName}`, `Exported ${new Date().toLocaleString()}`, ""];
  for (const item of items) {
    if (item.kind === "file") {
      if (config.mode === "local" && item.storagePath?.startsWith("data:")) {
        const base64 = item.storagePath.split(",")[1] ?? "";
        folder.file(item.title, base64, { base64: true });
      } else if (config.mode !== "local" && item.storagePath) {
        const { data } = await requireSupabase().storage.from("room-files").download(item.storagePath);
        if (data) folder.file(item.title, data);
      }
      lines.push(`FILE  ${item.title}  (${item.authorName}, ${new Date(item.createdAt).toLocaleString()})`);
    } else if (item.kind === "link") {
      lines.push(`LINK  ${item.title} — ${item.url}  (${item.authorName})`);
    } else {
      lines.push(`NOTE  ${item.body ?? item.title}  (${item.authorName})`);
    }
  }
  folder.file("manifest.txt", lines.join("\n"));
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${roomName.replace(/[^\w\- ]/g, "").trim() || "circle"}-export.zip`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function toItem(row: Record<string, unknown>): RoomItem {
  return {
    id: String(row.id),
    kind: row.kind as RoomItem["kind"],
    title: String(row.title),
    body: (row.body as string | null) ?? null,
    url: (row.url as string | null) ?? null,
    storagePath: (row.storage_path as string | null) ?? null,
    mimeType: (row.mime_type as string | null) ?? null,
    sizeBytes: Number(row.size_bytes ?? 0),
    authorName: String(row.author_name),
    authorUserId: String(row.author_user_id),
    createdAt: String(row.created_at),
  };
}
