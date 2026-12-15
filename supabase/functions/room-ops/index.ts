import { serviceClient, planForUser, PLAN_LIMITS, generateRoomCode, generateInviteSecret, hashSecret, hashPassword, verifyPassword, corsHeaders, jsonResponse } from "../_shared/room.ts";

type Action = "create" | "join" | "leave" | "close" | "extend" | "revoke-invite" | "new-invite" | "room-summary" | "remove-participant" | "export-urls";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);

  let body: { action?: Action; payload?: Record<string, unknown> } = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }
  const action = body.action;
  const payload = body.payload ?? {};

  const admin = serviceClient();
  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "");

  const { data: userData, error: userError } = await admin.auth.getUser(token);
  const user = userData?.user ?? null;
  if (userError || !user) return jsonResponse({ error: "Please sign in again." }, 401);

  try {
    if (action === "room-summary") {
      // Stored invitation secret in this browser session proves access.
      const code = String(payload.code ?? "").trim().toUpperCase();
      const secret = String(payload.secret ?? "");
      if (!code || !secret) return jsonResponse({ error: "This invitation link is incomplete." }, 400);
      const { data: room } = await admin.from("rooms").select("*").eq("code", code).maybeSingle();
      if (!room) return jsonResponse({ error: "This Circle was not found." }, 404);
      const { data: invite } = await admin.from("room_invites").select("*").eq("room_id", room.id).eq("secret_hash", hashSecret(secret)).maybeSingle();
      if (!invite) return jsonResponse({ error: "This invitation is not valid for this Circle." }, 403);
      if (invite.revoked_at) return jsonResponse({ error: "This invitation has been revoked." }, 403);
      const expired = room.status !== "active" || new Date(room.expires_at).getTime() <= Date.now();
      return jsonResponse({
        name: room.name,
        code: room.code,
        expiresAt: room.expires_at,
        expired,
        needsPassword: Boolean(room.password_hash),
      });
    }

    if (action === "new-invite") {
      const roomId = String(payload.roomId ?? "");
      const { data: room } = await admin.from("rooms").select("id, host_user_id").eq("id", roomId).maybeSingle();
      if (!room || room.host_user_id !== user.id) return jsonResponse({ error: "Only the host can issue a new invitation." }, 403);
      await admin.from("room_invites").update({ revoked_at: new Date().toISOString() }).eq("room_id", roomId).is("revoked_at", null);
      const secret = generateInviteSecret();
      await admin.from("room_invites").insert({ room_id: room.id, secret_hash: hashSecret(secret), created_by: user.id });
      return jsonResponse({ ok: true, inviteSecret: secret });
    }

      const name = String(payload.name ?? "").trim();
      const description = String(payload.description ?? "").trim().slice(0, 500);
      const durationMs = Number(payload.durationMs ?? 0);
      const password = String(payload.password ?? "");
      if (!name || name.length > 80) return jsonResponse({ error: "Give your Circle a name (up to 80 characters)." }, 400);
      if (!Number.isFinite(durationMs) || durationMs <= 0) return jsonResponse({ error: "Choose how long the Circle lasts." }, 400);

      const plan = await planForUser(admin, user.id);
      const limits = PLAN_LIMITS[plan];
      if (durationMs > limits.expiryMs) {
        return jsonResponse({ error: `Your plan allows a maximum of ${Math.round(limits.expiryMs / 3600000)} hours per Circle.` }, 400);
      }
      if (password && !limits.password) {
        return jsonResponse({ error: "Password protection needs Circle Pro or Circle Host." }, 400);
      }
      if (!limits.multipleRooms) {
        const { count } = await admin
          .from("rooms")
          .select("id", { count: "exact", head: true })
          .eq("host_user_id", user.id)
          .eq("status", "active");
        if ((count ?? 0) >= 1) {
          return jsonResponse({ error: "Close your current Circle before starting another on the Free plan." }, 409);
        }
      }

      let code = generateRoomCode();
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const { data: clash } = await admin.from("rooms").select("id").eq("code", code).maybeSingle();
        if (!clash) break;
        code = generateRoomCode();
      }

      const secret = generateInviteSecret();
      const expiresAt = new Date(Date.now() + durationMs).toISOString();
      const { data: room, error: roomError } = await admin
        .from("rooms")
        .insert({
          code,
          name,
          description: description || null,
          host_user_id: user.id,
          plan_snapshot: plan,
          max_participants: limits.participants,
          max_storage_bytes: limits.storageBytes,
          max_file_bytes: limits.fileBytes,
          password_hash: password ? hashPassword(password) : null,
          status: "active",
          expires_at: expiresAt,
        })
        .select("id, code, name, expires_at")
        .single();
      if (roomError || !room) return jsonResponse({ error: "Could not create the Circle. Please try again." }, 500);

      const { error: inviteError } = await admin.from("room_invites").insert({
        room_id: room.id,
        secret_hash: hashSecret(secret),
        created_by: user.id,
      });
      if (inviteError) return jsonResponse({ error: "Could not create the invitation. Please try again." }, 500);

      const displayName = String(payload.displayName ?? user.user_metadata?.display_name ?? "Host").trim().slice(0, 40) || "Host";
      await admin.from("profiles").upsert({ id: user.id, display_name: displayName, is_guest: false });
      const { error: partError } = await admin.from("room_participants").insert({
        room_id: room.id,
        user_id: user.id,
        display_name: displayName,
        role: "host",
      });
      if (partError) return jsonResponse({ error: "Could not add you to the Circle. Please try again." }, 500);

      return jsonResponse({ room, inviteSecret: secret, code: room.code });
    }

    if (action === "join") {
      const code = String(payload.code ?? "").trim().toUpperCase();
      const secret = String(payload.secret ?? "");
      const password = String(payload.password ?? "");
      const displayName = String(payload.displayName ?? "").trim();
      if (!code || !secret) return jsonResponse({ error: "This invitation link is incomplete." }, 400);
      if (!displayName || displayName.length > 40) return jsonResponse({ error: "Choose a display name (up to 40 characters)." }, 400);

      const { data: room } = await admin.from("rooms").select("*").eq("code", code).maybeSingle();
      if (!room) return jsonResponse({ error: "This Circle was not found. Check the link and try again." }, 404);
      if (room.status !== "active" || new Date(room.expires_at).getTime() <= Date.now()) {
        return jsonResponse({ error: "This Circle has ended." }, 410);
      }
      const { data: invite } = await admin
        .from("room_invites")
        .select("*")
        .eq("room_id", room.id)
        .eq("secret_hash", hashSecret(secret))
        .maybeSingle();
      if (!invite) return jsonResponse({ error: "This invitation is not valid for this Circle." }, 403);
      if (invite.revoked_at) return jsonResponse({ error: "This invitation has been revoked." }, 403);
      if (room.password_hash && !verifyPassword(password, room.password_hash)) {
        return jsonResponse({ error: "That password does not match this Circle." }, 403);
      }

      const { count } = await admin
        .from("room_participants")
        .select("id", { count: "exact", head: true })
        .eq("room_id", room.id)
        .is("left_at", null);
      if ((count ?? 0) >= room.max_participants) {
        return jsonResponse({ error: "This Circle is full." }, 409);
      }

      await admin.from("profiles").upsert({ id: user.id, display_name: displayName, is_guest: true });
      const { error: partError } = await admin.from("room_participants").upsert(
        { room_id: room.id, user_id: user.id, display_name: displayName, role: "guest", left_at: null, last_seen_at: new Date().toISOString() },
        { onConflict: "room_id,user_id" },
      );
      if (partError) return jsonResponse({ error: "Could not join the Circle. Please try again." }, 500);

      return jsonResponse({ roomId: room.id, code: room.code, name: room.name });
    }

    if (action === "leave") {
      const roomId = String(payload.roomId ?? "");
      await admin.from("room_participants").update({ left_at: new Date().toISOString() }).eq("room_id", roomId).eq("user_id", user.id);
      return jsonResponse({ ok: true });
    }

    if (action === "close") {
      const roomId = String(payload.roomId ?? "");
      const { data: room } = await admin.from("rooms").select("id, host_user_id").eq("id", roomId).maybeSingle();
      if (!room || room.host_user_id !== user.id) return jsonResponse({ error: "Only the host can close this Circle." }, 403);
      await admin.from("rooms").update({ status: "expired", expires_at: new Date().toISOString() }).eq("id", roomId);
      return jsonResponse({ ok: true });
    }

    if (action === "extend") {
      const roomId = String(payload.roomId ?? "");
      const addMs = Number(payload.addMs ?? 0);
      const { data: room } = await admin.from("rooms").select("*").eq("id", roomId).maybeSingle();
      if (!room || room.host_user_id !== user.id) return jsonResponse({ error: "Only the host can extend this Circle." }, 403);
      const plan = await planForUser(admin, user.id);
      const limit = PLAN_LIMITS[plan].expiryMs;
      const created = new Date(room.created_at).getTime();
      const next = Math.min(created + limit, Date.now() + addMs);
      const capped = next <= created + limit ? next : created + limit;
      await admin.from("rooms").update({ expires_at: new Date(capped).toISOString(), status: "active" }).eq("id", roomId);
      return jsonResponse({ ok: true, expiresAt: new Date(capped).toISOString() });
    }

    if (action === "revoke-invite") {
      const roomId = String(payload.roomId ?? "");
      const { data: room } = await admin.from("rooms").select("id, host_user_id").eq("id", roomId).maybeSingle();
      if (!room || room.host_user_id !== user.id) return jsonResponse({ error: "Only the host can revoke invitations." }, 403);
      await admin.from("room_invites").update({ revoked_at: new Date().toISOString() }).eq("room_id", roomId).is("revoked_at", null);
      return jsonResponse({ ok: true });
    }

    if (action === "remove-participant") {
      const roomId = String(payload.roomId ?? "");
      const participantId = String(payload.participantId ?? "");
      const { data: room } = await admin.from("rooms").select("id, host_user_id").eq("id", roomId).maybeSingle();
      if (!room || room.host_user_id !== user.id) return jsonResponse({ error: "Only the host can remove people." }, 403);
      await admin.from("room_participants").update({ left_at: new Date().toISOString() }).eq("id", participantId).eq("room_id", roomId);
      return jsonResponse({ ok: true });
    }

    if (action === "export-urls") {
      const roomId = String(payload.roomId ?? "");
      const { data: room } = await admin.from("rooms").select("id, host_user_id, status").eq("id", roomId).maybeSingle();
      if (!room) return jsonResponse({ error: "Circle not found." }, 404);
      const { data: member } = await admin.from("room_participants").select("id").eq("room_id", roomId).eq("user_id", user.id).is("left_at", null).maybeSingle();
      if (!member) return jsonResponse({ error: "You are not in this Circle." }, 403);
      const { data: items } = await admin.from("room_items").select("id, title, storage_path").eq("room_id", roomId).eq("kind", "file").is("deleted_at", null);
      const urls: { title: string; url: string }[] = [];
      for (const item of items ?? []) {
        if (!item.storage_path) continue;
        const { data: signed } = await admin.storage.from("room-files").createSignedUrl(item.storage_path, 3600);
        if (signed?.signedUrl) urls.push({ title: item.title, url: signed.signedUrl });
      }
      return jsonResponse({ urls });
    }

    return jsonResponse({ error: "Unknown action." }, 400);
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : "Something went wrong." }, 500);
  }
});
