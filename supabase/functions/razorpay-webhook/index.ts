import { serviceClient, corsHeaders, jsonResponse } from "../_shared/room.ts";

async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const webhookSecret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET") ?? "";
  if (!webhookSecret) {
    return jsonResponse({ error: "Payments are not configured yet." }, 503);
  }
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  const expected = await hmacSha256Hex(webhookSecret, raw);
  if (!signature || !timingSafeEqual(signature, expected)) {
    return jsonResponse({ error: "Invalid signature." }, 401);
  }

  let event: { event?: string; payload?: Record<string, unknown> } = {};
  try {
    event = JSON.parse(raw);
  } catch {
    return jsonResponse({ error: "Invalid payload." }, 400);
  }

  const admin = serviceClient();
  const payload = (event.payload ?? {}) as Record<string, unknown>;
  const subscriptionEntity = (payload.subscription as Record<string, unknown> | undefined) ?? {};
  const paymentEntity = (payload.payment as Record<string, unknown> | undefined) ?? {};
  const razorpaySubId = String(subscriptionEntity.id ?? paymentEntity.subscription_id ?? "");
  const status = String(subscriptionEntity.status ?? "");

  if (razorpaySubId) {
    const { data: existing } = await admin
      .from("subscriptions")
      .select("id, user_id")
      .eq("provider_subscription_id", razorpaySubId)
      .maybeSingle();
    if (existing) {
      const mapping: Record<string, string> = {
        active: "active",
        authenticated: "trialing",
        pending: "free",
        halted: "past_due",
        cancelled: "cancelled",
        completed: "expired",
        expired: "expired",
      };
      const notes = (subscriptionEntity.notes as Record<string, string> | undefined) ?? {};
      const plan = String(notes.plan ?? "").toLowerCase();
      await admin
        .from("subscriptions")
        .update({
          status: mapping[status] ?? existing.status ?? "free",
          ...(plan === "pro" || plan === "host" ? { plan } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id);
    }
  }

  return jsonResponse({ ok: true });
});
