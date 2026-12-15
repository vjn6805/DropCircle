import { createClient } from "@supabase/supabase-js@2";
import { createHash, randomBytes } from "node:crypto";

export const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export function serviceClient() {
  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !secret) throw new Error("Server is missing Supabase configuration.");
  return createClient(url, secret, { auth: { persistSession: false } });
}

/** The host's plan comes from the subscriptions table — never from the client. */
export async function planForUser(
  admin: ReturnType<typeof serviceClient>,
  userId: string,
): Promise<"free" | "pro" | "host"> {
  const { data } = await admin
    .from("subscriptions")
    .select("plan, status")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return "free";
  if (data.status === "active" || data.status === "trialing") {
    return (data.plan as "free" | "pro" | "host") ?? "free";
  }
  return "free";
}

export const PLAN_LIMITS = {
  free: { participants: 5, storageBytes: 250 * 1024 * 1024, fileBytes: 25 * 1024 * 1024, expiryMs: 2 * 60 * 60 * 1000, password: false },
  pro: { participants: 25, storageBytes: 5 * 1024 * 1024 * 1024, fileBytes: 100 * 1024 * 1024, expiryMs: 24 * 60 * 60 * 1000, password: true },
  host: { participants: 100, storageBytes: 20 * 1024 * 1024 * 1024, fileBytes: 250 * 1024 * 1024, expiryMs: 7 * 24 * 60 * 60 * 1000, password: true },
} as const;

export type PlanId = keyof typeof PLAN_LIMITS;

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateRoomCode(): string {
  const bytes = randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i += 1) code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return code;
}

export function generateInviteSecret(): string {
  return randomBytes(24).toString("base64url");
}

export function hashSecret(secret: string): string {
  return createHash("sha256").update(secret).digest("hex");
}

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")): string {
  const hash = createHash("sha256").update(`${salt}:${password}`).digest("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string | null): boolean {
  if (!stored) return false;
  const [salt, expected] = stored.split(":");
  if (!salt || !expected) return false;
  const actual = createHash("sha256").update(`${salt}:${password}`).digest("hex");
  return actual === expected;
}
