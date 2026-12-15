export interface AppConfig {
  supabaseUrl: string;
  supabasePublishableKey: string;
  isSupabaseConfigured: boolean;
  mode: "supabase" | "local";
}

function read(name: string): string {
  const value = import.meta.env[name];
  return typeof value === "string" ? value.trim() : "";
}

export const config: AppConfig = (() => {
  const supabaseUrl = read("VITE_SUPABASE_URL");
  const supabasePublishableKey = read("VITE_SUPABASE_PUBLISHABLE_KEY");
  const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);
  if (import.meta.env.DEV && !isSupabaseConfigured) {
    // A clear console warning beats a silently broken app.
    console.warn(
      "[DropCircle] VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY are not set. " +
        "Running in LOCAL PREVIEW mode: rooms live in this browser only. " +
        "See docs/ENVIRONMENT_SETUP.md to connect Supabase.",
    );
  }
  return {
    supabaseUrl,
    supabasePublishableKey,
    isSupabaseConfigured,
    mode: isSupabaseConfigured ? "supabase" : "local",
  };
})();

export function missingConfigNames(): string[] {
  const missing: string[] = [];
  if (!config.supabaseUrl) missing.push("VITE_SUPABASE_URL");
  if (!config.supabasePublishableKey) missing.push("VITE_SUPABASE_PUBLISHABLE_KEY");
  return missing;
}
