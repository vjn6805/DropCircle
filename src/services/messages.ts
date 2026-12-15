import { requireSupabase } from "./supabase";
import { config } from "../lib/config";
import { loadLocalRooms, saveLocalRooms } from "./rooms";

export interface RoomMessage {
  id: string;
  body: string;
  authorName: string;
  authorUserId: string;
  createdAt: string;
}

export async function fetchMessages(roomId: string): Promise<RoomMessage[]> {
  if (config.mode === "local") {
    const room = loadLocalRooms().find((r) => r.id === roomId);
    return room ? ((room.messages as RoomMessage[]).slice().reverse()) : [];
  }
  const { data } = await requireSupabase()
    .from("room_messages")
    .select("*")
    .eq("room_id", roomId)
    .is("deleted_at", null)
    .order("created_at", { ascending: true })
    .limit(200);
  return (data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    body: String(row.body),
    authorName: String(row.author_name),
    authorUserId: String(row.author_user_id),
    createdAt: String(row.created_at),
  }));
}

export async function sendMessage(roomId: string, body: string, authorName: string, authorUserId: string): Promise<RoomMessage> {
  const text = body.trim();
  if (!text) throw new Error("Write a message first.");
  if (text.length > 2000) throw new Error("Messages are limited to 2,000 characters.");
  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    const room = rooms.find((r) => r.id === roomId);
    if (!room) throw new Error("Circle not found.");
    const message: RoomMessage = {
      id: crypto.randomUUID(), body: text, authorName, authorUserId, createdAt: new Date().toISOString(),
    };
    (room.messages as RoomMessage[]).unshift(message);
    saveLocalRooms(rooms);
    return message;
  }
  const { data, error } = await requireSupabase()
    .from("room_messages")
    .insert({ room_id: roomId, author_user_id: authorUserId, author_name: authorName, body: text })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "Could not send the message.");
  return {
    id: String(data.id), body: String(data.body), authorName: String(data.author_name),
    authorUserId: String(data.author_user_id), createdAt: String(data.created_at),
  };
}

export async function deleteMessage(messageId: string): Promise<void> {
  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    for (const room of rooms) {
      room.messages = (room.messages as RoomMessage[]).filter((m) => m.id !== messageId);
    }
    saveLocalRooms(rooms);
    return;
  }
  await requireSupabase().from("room_messages").delete().eq("id", messageId);
}
