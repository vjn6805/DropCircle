import { requireSupabase, supabase } from "./supabase";
import { config } from "../lib/config";
import { ensureGuestSession } from "./auth";
import { entitlementsFor, type PlanId } from "../lib/entitlements";

export interface RoomRecord {
  id: string;
  code: string;
  name: string;
  description: string | null;
  hostUserId: string;
  maxParticipants: number;
  maxStorageBytes: number;
  maxFileBytes: number;
  expiresAt: string;
  createdAt: string;
  status: string;
  planSnapshot: string;
}

export interface ParticipantRecord {
  id: string;
  userId: string;
  displayName: string;
  role: "host" | "guest";
  joinedAt: string;
  lastSeenAt: string;
}

export interface CreateRoomInput {
  name: string;
  description?: string;
  durationMs: number;
  password?: string;
  displayName: string;
}

const LOCAL_ROOMS_KEY = "dropcircle.localRooms";

interface LocalRoom {
  id: string;
  code: string;
  name: string;
  description: string | null;
  hostUserId: string;
  maxParticipants: number;
  maxStorageBytes: number;
  maxFileBytes: number;
  expiresAt: string;
  createdAt: string;
  status: string;
  planSnapshot: string;
  password?: string;
  participants: { userId: string; displayName: string; role: "host" | "guest"; joinedAt: string; leftAt?: string | null }[];
  inviteSecret: string;
  items: unknown[];
  messages: unknown[];
  polls: unknown[];
}

function loadLocalRooms(): LocalRoom[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ROOMS_KEY) ?? "[]") as LocalRoom[];
  } catch {
    return [];
  }
}

function saveLocalRooms(rooms: LocalRoom[]) {
  localStorage.setItem(LOCAL_ROOMS_KEY, JSON.stringify(rooms));
}

function randomCode(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code = "";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  for (let i = 0; i < 6; i += 1) code += alphabet[bytes[i] % alphabet.length];
  return code;
}

function randomSecret(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function callRoomOps<T>(action: string, payload: Record<string, unknown>): Promise<T> {
  const client = requireSupabase();
  const { data: sessionData } = await client.auth.getSession();
  const token = sessionData.session?.access_token;
  const { data, error } = await client.functions.invoke("room-ops", {
    body: { action, payload },
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (error) {
    const message = (error as { message?: string }).message ?? "The server could not finish that request.";
    throw new Error(message);
  }
  return data as T;
}

export function inviteUrlFor(code: string, secret: string): string {
  const origin = window.location.origin;
  return `${origin}/join/${code}?token=${secret}`;
}

export async function createRoom(input: CreateRoomInput): Promise<{ room: RoomRecord; inviteUrl: string; code: string }> {
  if (config.mode === "local") {
    const user = localStorage.getItem("dropcircle.localUser");
    const me = user ? (JSON.parse(user) as { id: string }) : { id: "local-host" };
    const limits = entitlementsFor("free");
    const now = Date.now();
    const room: LocalRoom = {
      id: crypto.randomUUID(),
      code: randomCode(),
      name: input.name,
      description: input.description ?? null,
      hostUserId: me.id,
      maxParticipants: limits.maxParticipants,
      maxStorageBytes: limits.maxStorageBytes,
      maxFileBytes: limits.maxFileBytes,
      expiresAt: new Date(now + input.durationMs).toISOString(),
      createdAt: new Date(now).toISOString(),
      status: "active",
      planSnapshot: "free",
      password: input.password || undefined,
      participants: [{ userId: me.id, displayName: input.displayName || "Host", role: "host", joinedAt: new Date(now).toISOString(), leftAt: null }],
      inviteSecret: randomSecret(),
      items: [],
      messages: [],
      polls: [],
    };
    const rooms = loadLocalRooms().filter((r) => r.id !== room.id);
    rooms.unshift(room);
    saveLocalRooms(rooms);
    const record = toRoomRecord(room);
    return { room: record, inviteUrl: inviteUrlFor(record.code, room.inviteSecret), code: record.code };
  }

  await ensureGuestSession();
  const result = await callRoomOps<{ room: { id: string; code: string; name: string; expires_at: string }; inviteSecret: string }>("create", {
    name: input.name,
    description: input.description ?? "",
    durationMs: input.durationMs,
    password: input.password ?? "",
    displayName: input.displayName,
  });
  const limits = entitlementsFor("free");
  const room: RoomRecord = {
    id: result.room.id,
    code: result.room.code,
    name: result.room.name,
    description: input.description ?? null,
    hostUserId: "",
    maxParticipants: limits.maxParticipants,
    maxStorageBytes: limits.maxStorageBytes,
    maxFileBytes: limits.maxFileBytes,
    expiresAt: result.room.expires_at,
    createdAt: new Date().toISOString(),
    status: "active",
    planSnapshot: "free",
  };
  return { room, inviteUrl: inviteUrlFor(result.room.code, result.inviteSecret), code: result.room.code };
}

export async function getRoomSummary(code: string, secret: string): Promise<{ name: string; code: string; expiresAt: string; expired: boolean; needsPassword: boolean }> {
  if (config.mode === "local") {
    const room = loadLocalRooms().find((r) => r.code === code.toUpperCase());
    if (!room) throw new Error("This Circle was not found in local preview.");
    if (room.inviteSecret !== secret) throw new Error("This invitation is not valid for this Circle.");
    return {
      name: room.name,
      code: room.code,
      expiresAt: room.expiresAt,
      expired: room.status !== "active" || Date.parse(room.expiresAt) <= Date.now(),
      needsPassword: Boolean(room.password),
    };
  }
  return callRoomOps("room-summary", { code, secret });
}

export async function joinRoom(code: string, secret: string, displayName: string, password = ""): Promise<{ roomId: string; code: string; name: string }> {
  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    const room = rooms.find((r) => r.code === code.toUpperCase());
    if (!room) throw new Error("This Circle was not found in local preview.");
    if (room.inviteSecret !== secret) throw new Error("This invitation is not valid for this Circle.");
    if (Date.parse(room.expiresAt) <= Date.now() || room.status !== "active") throw new Error("This Circle has ended.");
    if (room.password && room.password !== password) throw new Error("That password does not match this Circle.");
    const active = room.participants.filter((p) => !p.leftAt);
    const me = JSON.parse(localStorage.getItem("dropcircle.localUser") ?? "{}") as { id?: string };
    const userId = me.id ?? "local-guest";
    if (!active.some((p) => p.userId === userId) && active.length >= room.maxParticipants) {
      throw new Error("This Circle is full.");
    }
    const existing = room.participants.find((p) => p.userId === userId);
    if (existing) {
      existing.leftAt = null;
      existing.displayName = displayName;
    } else {
      room.participants.push({ userId, displayName, role: "guest", joinedAt: new Date().toISOString(), leftAt: null });
    }
    saveLocalRooms(rooms);
    return { roomId: room.id, code: room.code, name: room.name };
  }
  await ensureGuestSession();
  return callRoomOps("join", { code, secret, displayName, password });
}

export async function closeRoom(roomId: string): Promise<void> {
  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    const room = rooms.find((r) => r.id === roomId);
    if (room) {
      room.status = "expired";
      room.expiresAt = new Date().toISOString();
      saveLocalRooms(rooms);
    }
    return;
  }
  await callRoomOps("close", { roomId });
}

export async function extendRoom(roomId: string, addMs: number): Promise<string> {
  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    const room = rooms.find((r) => r.id === roomId);
    if (!room) throw new Error("Circle not found.");
    room.expiresAt = new Date(Date.now() + addMs).toISOString();
    room.status = "active";
    saveLocalRooms(rooms);
    return room.expiresAt;
  }
  const result = await callRoomOps<{ expiresAt: string }>("extend", { roomId, addMs });
  return result.expiresAt;
}

export async function revokeInvite(roomId: string): Promise<void> {
  if (config.mode === "local") return;
  await callRoomOps("revoke-invite", { roomId });
}

export async function newInvite(roomId: string): Promise<string> {
  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    const room = rooms.find((r) => r.id === roomId);
    if (!room) throw new Error("Circle not found.");
    room.inviteSecret = randomSecret();
    saveLocalRooms(rooms);
    return inviteUrlFor(room.code, room.inviteSecret);
  }
  const result = await callRoomOps<{ inviteSecret: string }>("new-invite", { roomId });
  return result.inviteSecret;
}

export async function removeParticipant(roomId: string, participantId: string): Promise<void> {
  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    const room = rooms.find((r) => r.id === roomId);
    if (room) {
      const found = room.participants.find((p) => p.userId === participantId);
      if (found) found.leftAt = new Date().toISOString();
      saveLocalRooms(rooms);
    }
    return;
  }
  await callRoomOps("remove-participant", { roomId, participantId });
}

export async function fetchRoom(roomId: string): Promise<RoomRecord | null> {
  if (config.mode === "local") {
    const room = loadLocalRooms().find((r) => r.id === roomId) ?? loadLocalRooms().find((r) => r.code === roomId);
    return room ? toRoomRecord(room) : null;
  }
  const client = requireSupabase();
  const { data } = await client.from("rooms").select("*").eq("id", roomId).maybeSingle();
  if (!data) return null;
  return toRoomRecord(data as never);
}

export async function fetchParticipants(roomId: string): Promise<ParticipantRecord[]> {
  if (config.mode === "local") {
    const room = loadLocalRooms().find((r) => r.id === roomId);
    if (!room) return [];
    return room.participants.filter((p) => !p.leftAt).map((p) => ({
      id: p.userId,
      userId: p.userId,
      displayName: p.displayName,
      role: p.role,
      joinedAt: p.joinedAt,
      lastSeenAt: p.joinedAt,
    }));
  }
  const client = requireSupabase();
  const { data } = await client.from("room_participants").select("*").eq("room_id", roomId).is("left_at", null).order("joined_at");
  return (data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    userId: String(row.user_id),
    displayName: String(row.display_name),
    role: row.role === "host" ? "host" : "guest",
    joinedAt: String(row.joined_at),
    lastSeenAt: String(row.last_seen_at ?? row.joined_at),
  }));
}

export async function getMyPlan(): Promise<PlanId> {
  if (config.mode === "local" || !supabase) return "free";
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user?.id;
  if (!userId) return "free";
  const { data } = await supabase.from("subscriptions").select("plan, status").eq("user_id", userId).maybeSingle();
  if (!data) return "free";
  if (data.status === "active" || data.status === "trialing") return data.plan as PlanId;
  return "free";
}

function toRoomRecord(row: LocalRoom | Record<string, unknown>): RoomRecord {
  const r = row as Record<string, unknown>;
  return {
    id: String(r.id),
    code: String(r.code),
    name: String(r.name),
    description: (r.description as string | null) ?? null,
    hostUserId: String(r.hostUserId ?? r.host_user_id ?? ""),
    maxParticipants: Number(r.maxParticipants ?? r.max_participants ?? 5),
    maxStorageBytes: Number(r.maxStorageBytes ?? r.max_storage_bytes ?? 250 * 1024 * 1024),
    maxFileBytes: Number(r.maxFileBytes ?? r.max_file_bytes ?? 25 * 1024 * 1024),
    expiresAt: String(r.expiresAt ?? r.expires_at ?? new Date().toISOString()),
    createdAt: String(r.createdAt ?? r.created_at ?? new Date().toISOString()),
    status: String(r.status ?? "active"),
    planSnapshot: String(r.planSnapshot ?? r.plan_snapshot ?? "free"),
  };
}

export { loadLocalRooms, saveLocalRooms };
export type { LocalRoom };
