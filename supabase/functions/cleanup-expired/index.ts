import { serviceClient, corsHeaders, jsonResponse } from "../_shared/room.ts";

async function cleanupExpiredRooms(admin: ReturnType<typeof serviceClient>) {
  const nowIso = new Date().toISOString();
  const { data: rooms } = await admin
    .from("rooms")
    .select("id, status, cleanup_started_at")
    .or(`status.eq.active,status.eq.deleting`)
    .lte("expires_at", nowIso)
    .limit(50);

  let processed = 0;
  for (const room of rooms ?? []) {
    const roomId = room.id as string;
    if (room.status === "active") {
      await admin.from("rooms").update({ status: "expired" }).eq("id", roomId);
    }
    await admin.from("rooms").update({ status: "deleting", cleanup_started_at: new Date().toISOString() }).eq("id", roomId);

    try {
      // Delete every storage object under this room prefix, in pages.
      for (let page = 0; page < 20; page += 1) {
        const { data: files } = await admin.storage.from("room-files").list(roomId, { limit: 100, offset: page * 100 });
        const paths = (files ?? []).filter((f) => f.id).map((f) => `${roomId}/${f.name}`);
        if (paths.length === 0) break;
        await admin.storage.from("room-files").remove(paths);
      }
      await admin.from("rooms").update({
        status: "deleted",
        cleanup_completed_at: new Date().toISOString(),
        cleanup_error: null,
      }).eq("id", roomId);
      await admin.from("room_items").delete().eq("room_id", roomId);
      await admin.from("room_messages").delete().eq("room_id", roomId);
      await admin.from("poll_votes").delete().eq("room_id", roomId);
      await admin.from("poll_options").delete().eq("room_id", roomId);
      await admin.from("polls").delete().eq("room_id", roomId);
      await admin.from("room_participants").delete().eq("room_id", roomId);
      await admin.from("room_invites").delete().eq("room_id", roomId);
      processed += 1;
    } catch (error) {
      await admin.from("rooms").update({
        cleanup_error: error instanceof Error ? error.message : "Cleanup failed",
      }).eq("id", roomId);
      // The room stays in "deleting" so the next run retries it.
    }
  }
  return processed;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const cronSecret = Deno.env.get("CRON_SECRET") ?? "";
  const provided = req.headers.get("x-cron-secret") ?? req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (cronSecret && provided !== cronSecret) return jsonResponse({ error: "Unauthorized" }, 401);
  try {
    const processed = await cleanupExpiredRooms(serviceClient());
    return jsonResponse({ ok: true, processed });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : "Cleanup failed" }, 500);
  }
});
