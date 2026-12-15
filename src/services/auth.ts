import { requireSupabase } from "./supabase";
import { config } from "../lib/config";

export interface DropUser {
  id: string;
  email: string | null;
  displayName: string;
  isGuest: boolean;
}

const GUEST_KEY = "dropcircle.guest";
const LOCAL_USER_KEY = "dropcircle.localUser";

function localId(): string {
  let id = localStorage.getItem(GUEST_KEY);
  if (!id) {
    id = `local-${crypto.randomUUID()}`;
    localStorage.setItem(GUEST_KEY, id);
  }
  return id;
}

export function localUser(): DropUser {
  const raw = localStorage.getItem(LOCAL_USER_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as DropUser;
    } catch {
      /* fall through */
    }
  }
  const user: DropUser = {
    id: localId(),
    email: null,
    displayName: "Guest",
    isGuest: true,
  };
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
  return user;
}

/** Anonymous sign-in when Supabase is connected; a stable local identity otherwise. */
export async function ensureGuestSession(): Promise<DropUser> {
  if (!config.isSupabaseConfigured) return localUser();
  const client = requireSupabase();
  const { data } = await client.auth.getSession();
  if (data.session?.user) return toDropUser(data.session.user);
  const { data: signed, error } = await client.auth.signInAnonymously();
  if (error || !signed.user) {
    // Fall back to local identity so the UI never hard-fails; Supabase mode
    // still requires a session for real rooms, and the caller surfaces errors.
    return localUser();
  }
  return toDropUser(signed.user);
}

export async function signInWithEmail(email: string, password: string): Promise<DropUser> {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.user) throw new Error(error?.message ?? "Could not sign in.");
  return toDropUser(data.user);
}

export async function signUpWithEmail(email: string, password: string): Promise<DropUser> {
  const client = requireSupabase();
  const { data, error } = await client.auth.signUp({ email, password });
  if (error || !data.user) throw new Error(error?.message ?? "Could not create the account.");
  return toDropUser(data.user);
}

export async function signOut(): Promise<void> {
  if (!config.isSupabaseConfigured) return;
  await requireSupabase().auth.signOut();
}

export async function currentUser(): Promise<DropUser | null> {
  if (!config.isSupabaseConfigured) return localUser();
  const { data } = await requireSupabase().auth.getSession();
  return data.session?.user ? toDropUser(data.session.user) : null;
}

function toDropUser(user: {
  id: string;
  email?: string | null;
  is_anonymous?: boolean;
  user_metadata?: Record<string, unknown>;
}): DropUser {
  return {
    id: user.id,
    email: user.email ?? null,
    displayName: String(user.user_metadata?.display_name ?? "Guest"),
    isGuest: Boolean(user.is_anonymous),
  };
}
