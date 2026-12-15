import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "../lib/config";

export const supabase: SupabaseClient | null = config.isSupabaseConfigured
  ? createClient(config.supabaseUrl, config.supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: { eventsPerMessage: 100 },
      },
    })
  : null;

export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new Error("Supabase is not configured yet.");
  return supabase;
}
