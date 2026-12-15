import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { config } from "../lib/config";

export type RoomEvent =
  | { type: "participant_joined"; name: string }
  | { type: "participant_left"; name: string }
  | { type: "message_created" }
  | { type: "item_created" }
  | { type: "item_deleted" }
  | { type: "poll_changed" }
  | { type: "room_expired" };

/**
 * Subscribes to one room's private channel. Database changes are the source
 * of truth; broadcast events are hints that tell open tabs to refetch.
 */
export function subscribeToRoom(
  roomId: string,
  displayName: string,
  onEvent: (event: RoomEvent) => void,
  onPresence: (participants: { name: string; role?: string }[]) => void,
): () => void {
  if (config.mode === "local" || !supabase) {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<RoomEvent>).detail;
      if (detail) onEvent(detail);
    };
    window.addEventListener("dropcircle:room-event", handler as EventListener);
    return () => window.removeEventListener("dropcircle:room-event", handler as EventListener);
  }

  const client = supabase;
  const channel: RealtimeChannel = client.channel(`room:${roomId}`, {
    config: { private: true, broadcast: { self: false }, presence: { key: displayName } },
  });

  channel
    .on("broadcast", { event: "participant_joined" }, ({ payload }) => {
      onEvent({ type: "participant_joined", name: String(payload?.name ?? "Someone") });
    })
    .on("broadcast", { event: "participant_left" }, ({ payload }) => {
      onEvent({ type: "participant_left", name: String(payload?.name ?? "Someone") });
    })
    .on("broadcast", { event: "room_expired" }, () => onEvent({ type: "room_expired" }))
    .on("postgres_changes", { event: "*", schema: "public", table: "room_messages", filter: `room_id=eq.${roomId}` }, () => onEvent({ type: "message_created" }))
    .on("postgres_changes", { event: "*", schema: "public", table: "room_items", filter: `room_id=eq.${roomId}` }, () => onEvent({ type: "item_created" }))
    .on("postgres_changes", { event: "*", schema: "public", table: "polls", filter: `room_id=eq.${roomId}` }, () => onEvent({ type: "poll_changed" }))
    .on("postgres_changes", { event: "*", schema: "public", table: "poll_votes", filter: `room_id=eq.${roomId}` }, () => onEvent({ type: "poll_changed" }))
    .on("postgres_changes", { event: "*", schema: "public", table: "room_participants", filter: `room_id=eq.${roomId}` }, () => onEvent({ type: "item_created" }))
    .on("presence", { event: "sync" }, () => {
      const state = channel.presenceState<{ name?: string; role?: string }>();
      const people = Object.values(state).flat().map((p) => ({ name: p.name ?? "Guest", role: p.role }));
      onPresence(people);
    })
    .subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.track({ name: displayName, online_at: new Date().toISOString() });
      }
    });

  return () => {
    void client.removeChannel(channel);
  };
}

export function broadcastRoomEvent(roomId: string, event: RoomEvent, name?: string): void {
  if (config.mode === "local") {
    window.dispatchEvent(new CustomEvent("dropcircle:room-event", { detail: event }));
    localStorage.setItem(`dropcircle:event:${roomId}`, JSON.stringify({ event, at: Date.now() }));
    window.dispatchEvent(new StorageEvent("storage", { key: `dropcircle:event:${roomId}` }));
    return;
  }
  if (!supabase) return;
  void supabase.channel(`room:${roomId}`).send({
    type: "broadcast",
    event: event.type,
    payload: { name },
  });
}
