import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, LogOut } from "lucide-react";
import { currentUser, ensureGuestSession, signInWithEmail, signOut, signUpWithEmail, type DropUser } from "../services/auth";
import { getMyPlan } from "../services/rooms";
import { FieldLabel, inputClass, Notice, PageShell, StatusPill } from "./AppShell";
import { config } from "../lib/config";
import { entitlementsFor, formatBytes, type PlanId } from "../lib/entitlements";

export function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState<DropUser | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const current = await currentUser();
      if (alive) setUser(current);
    })();
    return () => { alive = false; };
  }, []);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!email.includes("@")) { setError("Enter a valid email address."); return; }
    if (password.length < 6) { setError("Use at least 6 characters."); return; }
    setBusy(true);
    try {
      const signed = mode === "signin" ? await signInWithEmail(email, password) : await signUpWithEmail(email, password);
      setUser(signed);
      navigate("/account");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally { setBusy(false); }
  };

  if (config.mode === "local") {
    return (
      <PageShell>
        <div className="mx-auto max-w-xl">
          <div className="screen p-8 text-center">
            <h1 className="display-3 text-ink">Host accounts are not connected yet</h1>
            <p className="mt-3 text-ink/65">
              You are in local preview mode. Add your Supabase keys to <code className="tag">.env.local</code> and host sign-in will work — see <code className="tag">docs/ENVIRONMENT_SETUP.md</code>.
            </p>
            <Link to="/app/create" className="btn btn-primary mt-6">Create a Circle in preview</Link>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-xl">
        <p className="tag text-ink/50">Host account</p>
        <h1 className="display-2 mt-3 text-ink">{user && !user.isGuest ? "You are signed in" : "Sign in as a host"}</h1>
        <p className="lede mt-4 text-ink/70">Hosts manage rooms and subscriptions. Guests never need an account.</p>

        {user && !user.isGuest ? (
          <div className="screen rise-in mt-8 p-6">
            <p className="font-display text-lg font-semibold text-ink">{user.email}</p>
            <p className="mt-1 text-ink/60">Signed in as a host.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/account" className="btn btn-primary">Go to account</Link>
              <button type="button" className="btn btn-ghost" onClick={async () => { await signOut(); setUser(null); }}>
                <LogOut aria-hidden="true" className="h-4 w-4" /> Sign out
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="screen rise-in mt-8 space-y-5 p-6 md:p-8">
            <div className="flex rounded-full border border-ink/15 p-1" role="tablist" aria-label="Sign in or create account">
              {(["signin", "signup"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={mode === value}
                  onClick={() => setMode(value)}
                  className={`flex-1 rounded-full px-4 py-2 font-display text-sm font-medium transition-colors ${mode === value ? "bg-ink text-paper" : "text-ink/60"}`}
                >
                  {value === "signin" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>
            <div>
              <FieldLabel htmlFor="auth-email">Email</FieldLabel>
              <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} mt-2`} autoComplete="email" />
            </div>
            <div>
              <FieldLabel htmlFor="auth-password">Password</FieldLabel>
              <input id="auth-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} mt-2`} autoComplete={mode === "signin" ? "current-password" : "new-password"} />
            </div>
            <Notice tone="error" message={error} />
            <button type="submit" className="btn btn-primary w-full" disabled={busy}>
              {busy ? "Working…" : mode === "signin" ? "Sign in" : "Create account"}
            </button>
            <p className="text-center text-[0.875rem] text-ink/55">Just joining a room? You do not need this — open your invitation link.</p>
          </form>
        )}
      </div>
    </PageShell>
  );
}

export function AccountPage() {
  const [user, setUser] = useState<DropUser | null>(null);
  const [plan, setPlan] = useState<PlanId>("free");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (config.mode === "local") {
        const guest = await ensureGuestSession();
        if (alive) { setUser(guest); setLoading(false); }
        return;
      }
      const current = await currentUser();
      const p = await getMyPlan();
      if (alive) { setUser(current); setPlan(p); setLoading(false); }
    })();
    return () => { alive = false; };
  }, []);

  const limits = entitlementsFor(plan);

  if (loading) {
    return (
      <PageShell>
        <p className="text-center font-display text-lg text-ink/70" role="status">Loading your account…</p>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl">
        <p className="tag text-ink/50">Account</p>
        <h1 className="display-2 mt-3 text-ink">Your account</h1>

        {config.mode === "local" ? (
          <div className="screen rise-in mt-8 p-6 md:p-8">
            <StatusPill tone="muted">Local preview</StatusPill>
            <p className="mt-4 text-ink/70">
              Host accounts and subscriptions need Supabase. In preview you can still create a free Circle in this browser.
            </p>
            <Link to="/app/create" className="btn btn-primary mt-6">Create a Circle <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          </div>
        ) : !user || user.isGuest ? (
          <div className="screen rise-in mt-8 p-6 md:p-8">
            <StatusPill tone="muted">Guest session</StatusPill>
            <p className="mt-4 text-ink/70">You are browsing as a guest. Create a host account to manage rooms and billing, or just create a free Circle now.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to="/auth" className="btn btn-primary">Host sign in</Link>
              <Link to="/app/create" className="btn btn-ghost">Create a Circle</Link>
            </div>
          </div>
        ) : (
          <>
            <div className="screen rise-in mt-8 p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-xl font-semibold text-ink">{user.email}</p>
                  <p className="mt-1 text-ink/60">Host account</p>
                </div>
                <StatusPill tone={plan === "free" ? "muted" : "lime"}>{plan === "free" ? "Free plan" : plan === "pro" ? "Circle Pro" : "Circle Host"}</StatusPill>
              </div>
              <dl className="mt-6 grid gap-4 border-t border-ink/10 pt-6 sm:grid-cols-3">
                <div>
                  <dt className="tag text-ink/45">People per room</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-ink">{limits.maxParticipants}</dd>
                </div>
                <div>
                  <dt className="tag text-ink/45">Storage per room</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-ink">{formatBytes(limits.maxStorageBytes)}</dd>
                </div>
                <div>
                  <dt className="tag text-ink/45">Max room life</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-ink">{Math.round(limits.maxExpiryMs / 3600000)} hours</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link to="/pricing" className="btn btn-primary">Manage plan</Link>
                <Link to="/app/create" className="btn btn-ghost">Create a Circle</Link>
                <button type="button" className="btn btn-ghost" onClick={async () => { await signOut(); window.location.href = "/auth"; }}>
                  <LogOut aria-hidden="true" className="h-4 w-4" /> Sign out
                </button>
              </div>
              <p className="mt-5 border-t border-ink/10 pt-4 text-[0.9375rem] text-ink/60">
                Checkout is handled by Razorpay when configured. Your plan is enforced server-side and can never be changed from the browser alone.
              </p>
            </div>
          </>
        )}
      </div>
    </PageShell>
  );
}
