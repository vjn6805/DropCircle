import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import QRCode from "qrcode";
import {
  ArrowRight, BarChart3, Check, Copy, Download, FileText, Link2, MessageSquare,
  MoreHorizontal, Plus, QrCode, Send, Settings, StickyNote, Timer, Trash2, Upload, Users, X,
} from "lucide-react";
import { AppShell, ConfirmDialog, FieldLabel, inputClass, Notice, PageShell, StatusPill } from "../../app/AppShell";
import { config } from "../../lib/config";
import { ensureGuestSession, localUser, type DropUser } from "../../services/auth";
import {
  closeRoom, createRoom, extendRoom, fetchParticipants, fetchRoom, getMyPlan,
  getRoomSummary, inviteUrlFor, joinRoom, newInvite, removeParticipant, revokeInvite,
  type ParticipantRecord, type RoomRecord,
} from "../../services/rooms";
import {
  addLinkItem, addNoteItem, deleteItem, downloadEverything, downloadItem, fetchItems, uploadFile,
  usedStorageBytes, type RoomItem,
} from "../../services/files";
import { deleteMessage, fetchMessages, sendMessage, type RoomMessage } from "../../services/messages";
import { closePoll, createPoll, fetchPolls, setActivePollRoom, votePoll, type Poll } from "../polls/polls";
import { broadcastRoomEvent, subscribeToRoom } from "../../services/realtime";
import { displayNameSchema, roomNameSchema, messageSchema, noteSchema, linkItemSchema, pollSchema, checkUploadFile } from "../../lib/validation";
import { entitlementsFor, expiryOptions, formatBytes, formatRemaining } from "../../lib/entitlements";
import { Avatar } from "../../components/RoomMocks";

const TABS = ["Shared", "Chat", "People", "Polls"] as const;
type Tab = (typeof TABS)[number];

function initials(name: string): string {
  return name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
}

function useCountdown(expiresAt: string | null) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!expiresAt) return undefined;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [expiresAt]);
  return expiresAt ? Math.max(0, Date.parse(expiresAt) - now) : 0;
}

function QrImage({ value, size = 220 }: { value: string; size?: number }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, { width: size, margin: 1, color: { dark: "#101827", light: "#ffffff" } })
      .then((url) => { if (alive) setSrc(url); })
      .catch(() => undefined);
    return () => { alive = false; };
  }, [value, size]);
  if (!src) return <div style={{ width: size, height: size }} className="rounded-[8px] bg-ink/5" aria-hidden="true" />;
  return <img src={src} width={size} height={size} alt="QR code for this Circle" className="rounded-[4px]" />;
}

export function AppEntryPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(clean)) {
      setError("Enter the 6-character Circle code from your host.");
      return;
    }
    setError("");
    setBusy(true);
    navigate(`/join/${clean}`);
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-2xl">
        <p className="tag text-ink/50">DropCircle app</p>
        <h1 className="display-2 mt-3 text-ink">Start a Circle, or join one.</h1>
        <p className="lede mt-4 max-w-[52ch] text-ink/70">
          Create a temporary room and share its QR code, or enter a code from a host. Nothing to install.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <section className="screen panel-dark card-lift rise-in rise-1 p-6" aria-labelledby="create-heading">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-lime text-lime-ink"><QrCode aria-hidden="true" className="h-5 w-5" /></span>
            <h2 id="create-heading" className="display-3 mt-4 !text-day">Create a Circle</h2>
            <p className="mt-2 !text-day/65">Name it, pick how long it lives, and share the code.</p>
            <button type="button" className="btn btn-lime mt-6 w-full" onClick={() => navigate("/app/create")}>
              Create a Circle <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </section>

          <section className="screen card-lift rise-in rise-2 p-6" aria-labelledby="join-heading">
            <h2 id="join-heading" className="display-3 text-ink">Join with a code</h2>
            <p className="mt-2 text-ink/65">No account needed. Use the code your host shared.</p>
            <form onSubmit={onSubmit} className="mt-6 space-y-3">
              <div>
                <FieldLabel htmlFor="join-code">Circle code</FieldLabel>
                <input
                  id="join-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. AB3K9P"
                  autoComplete="off"
                  className={`${inputClass} mt-2 font-mono uppercase tracking-[0.2em]`}
                  maxLength={6}
                />
              </div>
              <button type="submit" disabled={busy} className="btn btn-ghost w-full disabled:opacity-60">
                {busy ? "Opening…" : "Continue"}
              </button>
            </form>
          </section>
        </div>

        <Notice tone="error" message={error} onClose={() => setError("")} />

        {config.mode === "local" && (
          <p className="mt-8 border-t border-ink/10 pt-5 text-[0.9375rem] leading-relaxed text-ink/60">
            You are in <strong className="font-display font-semibold text-ink">local preview mode</strong>. Rooms are stored in this
            browser only, so a second device cannot join yet. Add your Supabase keys in <code className="tag">.env.local</code> to
            enable real sharing — see <code className="tag">docs/ENVIRONMENT_SETUP.md</code>.
          </p>
        )}
      </div>
    </PageShell>
  );
}

export function CreateCirclePage() {
  const navigate = useNavigate();
  const [plan, setPlan] = useState<"free" | "pro" | "host">("free");
  const [me, setMe] = useState<DropUser | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [durationMs, setDurationMs] = useState(2 * 60 * 60 * 1000);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const user = await ensureGuestSession();
      if (!alive) return;
      setMe(user);
      setDisplayName(user.displayName && user.displayName !== "Guest" ? user.displayName : "Host");
      const p = await getMyPlan();
      if (alive) setPlan(p);
    })();
    return () => { alive = false; };
  }, []);

  const limits = entitlementsFor(plan);
  const options = useMemo(() => expiryOptions(plan), [plan]);

  useEffect(() => {
    if (options.length && !options.some((o) => o.ms === durationMs)) {
      setDurationMs(options[options.length - 1].ms);
    }
  }, [options, durationMs]);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const nameCheck = roomNameSchema.safeParse(name);
    if (!nameCheck.success) { setError(nameCheck.error.issues[0].message); return; }
    const displayCheck = displayNameSchema.safeParse(displayName);
    if (!displayCheck.success) { setError(displayCheck.error.issues[0].message); return; }
    if (password && !limits.passwordProtection) {
      setError("Password protection needs Circle Pro or Circle Host.");
      return;
    }
    setBusy(true);
    try {
      const user = me ?? (await ensureGuestSession());
      const { room, inviteUrl } = await createRoom({
        name: name.trim(),
        description: description.trim() || undefined,
        durationMs,
        password: password || undefined,
        displayName: displayName.trim(),
      });
      sessionStorage.setItem(`dropcircle:invite:${room.id}`, inviteUrl);
      sessionStorage.setItem(`dropcircle:me:${room.id}`, user.id);
      navigate(`/c/${room.code}`, { state: { roomId: room.id, inviteUrl } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the Circle.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-2xl">
        <p className="tag text-ink/50">New Circle</p>
        <h1 className="display-2 mt-3 text-ink">Create a Circle</h1>
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.5fr]">
          <aside className="screen panel-dark rise-in rise-1 p-6">
            <p className="tag !text-day/50">Your plan</p>
            <p className="display-3 mt-2 !text-day">{plan === "free" ? "Free" : plan === "pro" ? "Circle Pro" : "Circle Host"}</p>
            <ul className="mt-5 space-y-3 border-t border-day/15 pt-5 text-[0.9375rem] !text-day/75">
              <li className="flex items-center gap-2.5"><Users aria-hidden="true" className="h-4 w-4 text-lime" /> Up to {limits.maxParticipants} people</li>
              <li className="flex items-center gap-2.5"><Upload aria-hidden="true" className="h-4 w-4 text-lime" /> {formatBytes(limits.maxStorageBytes)} total storage</li>
              <li className="flex items-center gap-2.5"><Timer aria-hidden="true" className="h-4 w-4 text-lime" /> Rooms last up to {Math.round(limits.maxExpiryMs / 3600000)} hours</li>
              <li className="flex items-center gap-2.5"><Check aria-hidden="true" className="h-4 w-4 text-lime" /> {limits.passwordProtection ? "Password protection on" : "No password protection on this plan"}</li>
            </ul>
            <p className="mt-5 border-t border-day/15 pt-4 text-[0.875rem] leading-relaxed !text-day/55">Set a name and a time. You get a QR code right after. People scan it and enter — no account for them.</p>
          </aside>
          <form onSubmit={onSubmit} className="screen rise-in rise-2 space-y-6 p-6 md:p-8">
          <div>
            <FieldLabel htmlFor="circle-name">Circle name</FieldLabel>
            <input id="circle-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Design studio" className={`${inputClass} mt-2`} maxLength={80} />
          </div>
          <div>
            <FieldLabel htmlFor="circle-desc" hint="Optional. One line helps people know what this room is for.">Description</FieldLabel>
            <input id="circle-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Workshop files and questions" className={`${inputClass} mt-2`} maxLength={500} />
          </div>
          <div>
            <FieldLabel htmlFor="your-name">Your display name</FieldLabel>
            <input id="your-name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="e.g. Priya" className={`${inputClass} mt-2`} maxLength={40} />
          </div>
          <div>
            <FieldLabel htmlFor="circle-duration">How long it lives</FieldLabel>
            <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Duration">
              {options.map((option) => (
                <button
                  key={option.ms}
                  type="button"
                  role="radio"
                  aria-checked={durationMs === option.ms}
                  onClick={() => setDurationMs(option.ms)}
                  className={`rounded-full border px-4 py-2 font-display text-sm font-medium transition-colors ${
                    durationMs === option.ms ? "border-lime bg-lime text-lime-ink" : "border-ink/20 text-ink hover:border-ink/50"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="circle-password" hint={limits.passwordProtection ? "Optional. Guests enter this after scanning." : "Password protection is on Circle Pro and Circle Host."}>Password (optional)</FieldLabel>
            <input
              id="circle-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={limits.passwordProtection ? "Leave empty for an open room" : "Pro feature"}
              disabled={!limits.passwordProtection}
              className={`${inputClass} mt-2 disabled:opacity-50`}
              autoComplete="new-password"
            />
          </div>
          <Notice tone="error" message={error} />
          <button type="submit" disabled={busy || !me} className="btn btn-primary w-full disabled:opacity-60">
            {busy ? "Creating…" : "Create Circle"}
          </button>
          <p className="text-center text-[0.875rem] text-ink/50">Free rooms last up to 2 hours and hold 5 people.</p>
          </form>
        </div>
      </div>
    </PageShell>
  );
}

export function JoinCirclePage() {
  const { code: rawCode } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const code = (rawCode ?? "").toUpperCase();
  const token = searchParams.get("token") ?? "";
  const [summary, setSummary] = useState<{ name: string; expiresAt: string; expired: boolean; needsPassword: boolean } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "done" | "error">("loading");
  const [error, setError] = useState("");
  const [displayName, setDisplayName] = useState(() => localUser().displayName !== "Guest" ? localUser().displayName : "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!code || !token) {
        if (alive) { setStatus("error"); setError("This link is missing its invitation. Ask your host for a new one."); }
        return;
      }
      try {
        const data = await getRoomSummary(code, token);
        if (!alive) return;
        setSummary(data);
        setStatus(data.expired ? "error" : "ready");
        if (data.expired) setError("This Circle has ended.");
      } catch (err) {
        if (!alive) return;
        setStatus("error");
        setError(err instanceof Error ? err.message : "This invitation could not be opened.");
      }
    })();
    return () => { alive = false; };
  }, [code, token]);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const nameCheck = displayNameSchema.safeParse(displayName);
    if (!nameCheck.success) { setError(nameCheck.error.issues[0].message); return; }
    setBusy(true);
    try {
      const result = await joinRoom(code, token, displayName.trim(), password);
      sessionStorage.setItem(`dropcircle:invite:${result.roomId}`, inviteUrlFor(code, token));
      navigate(`/c/${code}`, { state: { roomId: result.roomId } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join the Circle.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-xl">
        <p className="tag text-ink/50">You are invited</p>
        {status === "loading" && (
          <div className="screen rise-in mt-6 p-8 text-center" role="status">
            <div className="spinner" aria-hidden="true" />
            <p className="mt-4 font-display text-lg font-medium text-ink">Opening your Circle…</p>
            <p className="mt-2 text-ink/60">Checking the invitation.</p>
          </div>
        )}
        {status === "error" && (
          <div className="screen rise-in mt-6 p-8">
            <h1 className="display-3 text-ink">This Circle cannot be opened</h1>
            <Notice tone="error" message={error} />
            <Link to="/app" className="btn btn-ghost mt-6">Back to start</Link>
          </div>
        )}
        {status === "ready" && summary && (
          <form onSubmit={onSubmit} className="screen rise-in mt-6 space-y-6 p-6 md:p-8">
            <div>
              <h1 className="display-3 text-ink">{summary.name}</h1>
              <p className="mt-2 text-ink/65">Join as a guest. No account, no install. {formatRemaining(Date.parse(summary.expiresAt) - Date.now())} when you enter.</p>
            </div>
            <div>
              <FieldLabel htmlFor="guest-name">Your display name</FieldLabel>
              <input id="guest-name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="e.g. Sam" className={`${inputClass} mt-2`} maxLength={40} autoFocus />
            </div>
            {summary.needsPassword && (
              <div>
                <FieldLabel htmlFor="guest-password">Room password</FieldLabel>
                <input id="guest-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} mt-2`} autoComplete="current-password" />
              </div>
            )}
            <Notice tone="error" message={error} />
            <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-60">
              {busy ? "Joining…" : "Join Circle"}
            </button>
          </form>
        )}
      </div>
    </PageShell>
  );
}

function ItemIcon({ kind }: { kind: RoomItem["kind"] }) {
  if (kind === "link") return <Link2 aria-hidden="true" className="h-4 w-4" />;
  if (kind === "note") return <StickyNote aria-hidden="true" className="h-4 w-4" />;
  return <FileText aria-hidden="true" className="h-4 w-4" />;
}

export function CircleRoomPage() {
  const { code: rawCode } = useParams();
  const code = (rawCode ?? "").toUpperCase();
  const navigate = useNavigate();
  const [me, setMe] = useState<DropUser | null>(null);
  const [room, setRoom] = useState<RoomRecord | null>(null);
  const [participants, setParticipants] = useState<ParticipantRecord[]>([]);
  const [items, setItems] = useState<RoomItem[]>([]);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [tab, setTab] = useState<Tab>("Shared");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [inviteUrl, setInviteUrl] = useState("");
  const [showQr, setShowQr] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploadState, setUploadState] = useState<{ name: string; progress: number } | null>(null);
  const [usedBytes, setUsedBytes] = useState(0);
  const [presenceNames, setPresenceNames] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const remaining = useCountdown(room?.expiresAt ?? null);
  const expired = !room || room.status !== "active" || remaining <= 0;
  const isHost = Boolean(me && room && me.id === room.hostUserId);
  const myParticipant = participants.find((p) => p.userId === me?.id);
  const isMember = Boolean(myParticipant) || isHost;

  const refresh = async (roomId: string, userId: string) => {
    const [nextRoom, nextPeople, nextItems, nextMessages, nextPolls, nextUsed] = await Promise.all([
      fetchRoom(roomId),
      fetchParticipants(roomId),
      fetchItems(roomId),
      fetchMessages(roomId),
      fetchPolls(roomId, userId),
      usedStorageBytes(roomId),
    ]);
    if (nextRoom) setRoom(nextRoom);
    setParticipants(nextPeople);
    setItems(nextItems);
    setMessages(nextMessages);
    setPolls(nextPolls);
    setUsedBytes(nextUsed);
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const user = await ensureGuestSession();
        if (!alive) return;
        setMe(user);
        const storedRoomId = sessionStorage.getItem(`dropcircle:room:${code}`);
        const local = config.mode === "local" ? await fetchRoom(code) : null;
        const roomId = local?.id ?? storedRoomId ?? code;
        const resolved = local ?? (await fetchRoom(roomId));
        if (!resolved) {
          if (alive) { setError("This Circle was not found. Open the invitation link again, or ask your host for a new code."); setLoading(false); }
          return;
        }
        if (alive) {
          sessionStorage.setItem(`dropcircle:room:${resolved.code}`, resolved.id);
          setRoom(resolved);
          const storedInvite = sessionStorage.getItem(`dropcircle:invite:${resolved.id}`) ?? (config.mode === "local" ? "" : "");
          if (storedInvite) setInviteUrl(storedInvite);
          else if (config.mode === "local") {
            const raw = localStorage.getItem("dropcircle.localRooms");
            const rooms = raw ? (JSON.parse(raw) as Array<{ id: string; code: string; inviteSecret: string }>) : [];
            const found = rooms.find((r) => r.id === resolved.id);
            if (found) setInviteUrl(inviteUrlFor(found.code, found.inviteSecret));
          }
          setActivePollRoom(resolved.id);
          await refresh(resolved.id, user.id);
          setLoading(false);
        }
      } catch (err) {
        if (alive) { setError(err instanceof Error ? err.message : "Could not open this Circle."); setLoading(false); }
      }
    })();
    return () => { alive = false; // eslint-disable-next-line react-hooks/exhaustive-deps
    };
  }, [code]);

  useEffect(() => {
    if (!room || !me) return undefined;
    const unsub = subscribeToRoom(room.id, me.displayName, (event) => {
      if (event.type === "participant_joined") setNotice(`${event.name} joined the Circle.`);
      if (event.type === "participant_left") setNotice(`${event.name} left the Circle.`);
      if (event.type === "room_expired") setNotice("This Circle has ended.");
      void refresh(room.id, me.id);
    }, (people) => setPresenceNames(people.map((p) => p.name)));
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id, me?.id]);

  useEffect(() => {
    if (!room) return undefined;
    const onStorage = (event: StorageEvent) => {
      if (event.key?.startsWith("dropcircle:event:") && me) void refresh(room.id, me.id);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id, me?.id]);

  const act = async (fn: () => Promise<void>, success: string) => {
    setError("");
    setBusy(true);
    try {
      await fn();
      setNotice(success);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const onFileChosen = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !room || !me) return;
    const typeError = checkUploadFile(file, room.maxFileBytes);
    if (typeError) { setError(typeError); return; }
    setUploadState({ name: file.name, progress: 0 });
    try {
      await uploadFile(room.id, file, me.displayName, me.id, room.maxFileBytes, room.maxStorageBytes, (p) => {
        setUploadState({ name: file.name, progress: p.total ? Math.round((p.loaded / p.total) * 100) : 100 });
      });
      setNotice(`“${file.name}” is now in the room.`);
      broadcastRoomEvent(room.id, { type: "item_created" });
      await refresh(room.id, me.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadState(null);
    }
  };

  if (loading) {
    return (
      <PageShell>
        <div className="mx-auto max-w-xl text-center" role="status">
          <div className="spinner" aria-hidden="true" />
          <p className="mt-4 font-display text-xl font-medium text-ink">Opening your Circle…</p>
          <p className="mt-2 text-ink/60">Loading the room.</p>
        </div>
      </PageShell>
    );
  }

  if (!room) {
    return (
      <PageShell>
        <div className="mx-auto max-w-xl">
          <div className="screen p-8">
            <h1 className="display-3 text-ink">This Circle cannot be opened</h1>
            <Notice tone="error" message={error || "This Circle was not found."} />
            <Link to="/app" className="btn btn-ghost mt-6">Back to start</Link>
          </div>
        </div>
      </PageShell>
    );
  }

  const quotaPct = room.maxStorageBytes ? Math.min(100, Math.round((usedBytes / room.maxStorageBytes) * 100)) : 0;

  return (
    <div className="shell page-in py-6 md:py-10">
      <div className="screen overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-ink/10 px-4 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-display text-xl font-semibold tracking-tight text-ink">{room.name}</h1>
              {expired ? <StatusPill tone="muted">Ended</StatusPill> : <StatusPill tone="lime"><Timer aria-hidden="true" className="h-3 w-3" /> {formatRemaining(remaining)}</StatusPill>}
              {isHost && <StatusPill tone="ink">Host</StatusPill>}
            </div>
            <p className="mt-1 font-mono text-xs tracking-[0.18em] text-ink/45">CODE {room.code}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => { setShowQr(true); }} className="btn btn-ghost !px-4 !py-2.5 text-sm" disabled={!inviteUrl}>
              <QrCode aria-hidden="true" className="h-4 w-4" /> QR code
            </button>
            <button
              type="button"
              className="btn btn-ghost !px-4 !py-2.5 text-sm"
              disabled={!inviteUrl}
              onClick={async () => {
                try { await navigator.clipboard.writeText(inviteUrl); setNotice("Invitation link copied."); }
                catch { setError("Copy failed. Open the QR code dialog and copy the link from there."); }
              }}
            >
              <Copy aria-hidden="true" className="h-4 w-4" /> Copy link
            </button>
            <button type="button" onClick={() => setShowSettings(true)} className="btn btn-ghost !px-4 !py-2.5 text-sm" aria-label="Room settings">
              <Settings aria-hidden="true" className="h-4 w-4" /> Settings
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 border-b border-ink/10 px-4 py-3 sm:px-6" aria-label="People in this room">
          <span className="inline-flex items-center gap-1.5 font-display text-sm font-medium text-ink/70">
            <Users aria-hidden="true" className="h-4 w-4" /> {participants.length} of {room.maxParticipants}
          </span>
          <div className="flex items-center">
            {participants.slice(0, 6).map((p, index) => (
              <Avatar key={p.id} initials={initials(p.displayName)} tone={p.role === "host" ? "lime" : index % 3 === 0 ? "blue" : "paper"} className={`h-6 w-6 text-[9px] ring-2 ring-screen ${index ? "-ml-1.5" : ""}`} />
            ))}
          </div>
          {presenceNames.length > 0 && <span className="tag text-ink/45">{presenceNames.length} online now</span>}
          <span className="ml-auto hidden font-mono text-[0.6875rem] text-ink/40 sm:inline">{formatBytes(usedBytes)} of {formatBytes(room.maxStorageBytes)} used</span>
        </div>
        <div className="h-1 bg-ink/8" role="progressbar" aria-valuenow={quotaPct} aria-valuemin={0} aria-valuemax={100} aria-label="Storage used">
          <div className="h-full bg-lime transition-[width] duration-500" style={{ width: `${quotaPct}%` }} />
        </div>

        <div className="px-4 pt-4 sm:px-6">
          <Notice tone="success" message={notice} onClose={() => setNotice("")} />
          <Notice tone="error" message={error} onClose={() => setError("")} />
          {expired && <p role="status" className="mt-3 rounded-[10px] border border-ink/10 bg-screen-2 px-4 py-3 text-[0.9375rem] text-ink/70">This Circle has ended. Its content is no longer available.</p>}
          {!isMember && !expired && (
            <p className="mt-3 rounded-[10px] border border-blue/30 bg-blue/10 px-4 py-3 text-[0.9375rem] text-ink">
              You are viewing this room. Join with your invitation link to share files and messages.
            </p>
          )}
        </div>

        <div className="px-4 pt-4 sm:px-6">
          <div className="flex gap-1 overflow-x-auto rounded-full border border-ink/10 bg-screen-2 p-1" role="tablist" aria-label="Room sections">
            {TABS.map((name) => (
              <button
                key={name}
                type="button"
                role="tab"
                aria-selected={tab === name}
                onClick={() => setTab(name)}
                className={`whitespace-nowrap rounded-full px-4 py-2 font-display text-sm font-medium transition-all active:scale-[0.97] ${
                  tab === name ? "bg-ink text-paper shadow-sm" : "text-ink/55 hover:text-ink"
                }`}
              >
                {name}
                {name === "Chat" && messages.length > 0 && <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[0.6875rem] ${tab === name ? "bg-lime text-lime-ink" : "bg-ink/10"}`}>{messages.length}</span>}
                {name === "Polls" && polls.length > 0 && <span className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[0.6875rem] ${tab === name ? "bg-lime text-lime-ink" : "bg-ink/10"}`}>{polls.length}</span>}
              </button>
            ))}
          </div>
        </div>

        <div key={tab} className="tab-panel px-4 pb-6 pt-5 sm:px-6">
          {tab === "Shared" && me && (
            <SharedTab
              room={room} me={me} items={items} expired={expired} isHost={isHost}
              onUploadClick={() => fileInputRef.current?.click()}
              onDownload={(item) => act(async () => { await downloadItem(item); }, "Download started.")}
              onDelete={(item) => act(async () => { await deleteItem(item); broadcastRoomEvent(room.id, { type: "item_deleted" }); await refresh(room.id, me!.id); }, "Removed from the room.")}
              onAddLink={async (title, url) => { await addLinkItem(room.id, title, url, me!.displayName, me!.id); broadcastRoomEvent(room.id, { type: "item_created" }); await refresh(room.id, me!.id); }}
              onAddNote={async (body) => { await addNoteItem(room.id, body, me!.displayName, me!.id); broadcastRoomEvent(room.id, { type: "item_created" }); await refresh(room.id, me!.id); }}
              onDownloadAll={() => act(async () => { await downloadEverything(room.id, room.name, items); }, "Export started.")}
              setError={setError}
            />
          )}
          {tab === "Chat" && me && (
            <ChatTab
              room={room} me={me} messages={messages} expired={expired} isHost={isHost}
              onRefresh={() => refresh(room.id, me!.id)}
              broadcast={() => broadcastRoomEvent(room.id, { type: "message_created" })}
              setError={setError} setNotice={setNotice}
            />
          )}
          {tab === "People" && me && (
            <PeopleTab participants={participants} me={me} isHost={isHost} presenceNames={presenceNames} onRemove={(p) => act(async () => { await removeParticipant(room.id, p.userId); await refresh(room.id, me!.id); }, `${p.displayName} was removed.`)} />
          )}
          {tab === "Polls" && me && (
            <PollsTab
              room={room} me={me} polls={polls} expired={expired} isHost={isHost}
              onRefresh={() => refresh(room.id, me!.id)}
              broadcast={() => broadcastRoomEvent(room.id, { type: "poll_changed" })}
              setError={setError}
            />
          )}
        </div>
      </div>

      <input ref={fileInputRef} type="file" className="sr-only" aria-label="Choose a file to share" onChange={onFileChosen} />
      {uploadState && (
        <div className="screen dialog-in fixed bottom-5 left-5 z-50 max-w-xs p-4" role="status">
          <p className="truncate font-display text-sm font-medium text-ink">Uploading {uploadState.name}</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
            <div className="h-full bg-lime transition-[width] duration-300" style={{ width: `${uploadState.progress}%` }} />
          </div>
          <p className="mt-1 font-mono text-[0.6875rem] text-ink/50">{uploadState.progress}%</p>
        </div>
      )}

      {showQr && (
        <div className="dialog-backdrop fixed inset-0 z-[70] flex items-end justify-center bg-night/60 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label="Invitation QR code">
          <div className="screen dialog-in w-full max-w-sm p-6 text-center">
            <div className="flex items-start justify-between">
              <h2 className="display-3 text-left text-ink">Scan to join</h2>
              <button type="button" onClick={() => setShowQr(false)} aria-label="Close QR code" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink">
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            <div className="qr-pop mt-5 flex justify-center">
              {inviteUrl ? <QrImage value={inviteUrl} /> : <p className="text-ink/60">No invitation link is available in this session.</p>}
            </div>
            <p className="mt-4 break-all font-mono text-[0.6875rem] leading-relaxed text-ink/55">{inviteUrl}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button type="button" className="btn btn-primary !px-4 !py-2.5 text-sm" onClick={async () => { try { await navigator.clipboard.writeText(inviteUrl); setNotice("Invitation link copied."); } catch { setError("Copy failed."); } }}>
                <Copy aria-hidden="true" className="h-4 w-4" /> Copy link
              </button>
              <button type="button" className="btn btn-ghost !px-4 !py-2.5 text-sm" onClick={() => setShowQr(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {showSettings && (
        <div className="dialog-backdrop fixed inset-0 z-[70] flex items-end justify-center bg-night/60 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label="Room settings">
          <div className="screen dialog-in w-full max-w-md p-6">
            <div className="flex items-start justify-between">
              <h2 className="display-3 text-ink">Room settings</h2>
              <button type="button" onClick={() => setShowSettings(false)} aria-label="Close settings" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink">
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            {isHost ? (
              <div className="mt-5 space-y-4">
                <div>
                  <p className="font-display text-sm font-semibold text-ink">Invitation</p>
                  <p className="mt-1 text-[0.9375rem] text-ink/65">Revoke the current link and issue a new one. Existing people stay in the room.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className="btn btn-ghost !px-4 !py-2.5 text-sm" disabled={busy} onClick={() => act(async () => { await revokeInvite(room.id); const url = await newInvite(room.id); setInviteUrl(url); }, "New invitation issued. The old link no longer works.")}>
                      <Copy aria-hidden="true" className="h-4 w-4" /> New invitation
                    </button>
                    <button type="button" className="btn btn-ghost !px-4 !py-2.5 text-sm" disabled={busy || expired} onClick={() => act(async () => { const until = await extendRoom(room.id, 60 * 60 * 1000); setRoom((r) => (r ? { ...r, expiresAt: until, status: "active" } : r)); }, "Circle extended by one hour, within your plan limit.")}>
                      Extend by 1 hour
                    </button>
                  </div>
                </div>
                <div className="border-t border-ink/10 pt-4">
                  <p className="font-display text-sm font-semibold text-ink">Close this Circle</p>
                  <p className="mt-1 text-[0.9375rem] text-ink/65">Ends the room now. Its files and messages are scheduled for deletion.</p>
                  <button type="button" className="btn btn-primary mt-3 !px-4 !py-2.5 text-sm" onClick={() => { setShowSettings(false); setConfirmClose(true); }}>
                    Close Circle
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-ink/65">Only the host can change room settings. You can leave at any time.</p>
            )}
            <button type="button" className="btn btn-ghost mt-6 !px-4 !py-2.5 text-sm" onClick={() => setShowSettings(false)}>Done</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmClose}
        title="Close this Circle?"
        body="The room ends now. Nobody can join, upload or post, and its content is scheduled for deletion."
        confirmLabel="Close Circle"
        onCancel={() => setConfirmClose(false)}
        onConfirm={() => {
          setConfirmClose(false);
          void act(async () => {
            await closeRoom(room.id);
            broadcastRoomEvent(room.id, { type: "room_expired" });
            setRoom((r) => (r ? { ...r, status: "expired", expiresAt: new Date().toISOString() } : r));
          }, "Circle closed.");
        }}
      />
      <button type="button" className="sr-only" aria-hidden="true" tabIndex={-1} onClick={() => navigate("/app")} />
    </div>
  );
}

function SharedTab({
  room, me, items, expired, isHost, onUploadClick, onDownload, onDelete, onAddLink, onAddNote, onDownloadAll, setError,
}: {
  room: RoomRecord;
  me: DropUser;
  items: RoomItem[];
  expired: boolean;
  isHost: boolean;
  onUploadClick: () => void;
  onDownload: (item: RoomItem) => void;
  onDelete: (item: RoomItem) => void;
  onAddLink: (title: string, url: string) => Promise<void>;
  onAddNote: (body: string) => Promise<void>;
  onDownloadAll: () => void;
  setError: (message: string) => void;
}) {
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RoomItem | null>(null);
  const canPost = !expired;
  const isMine = (item: RoomItem) => item.authorUserId === me.id;

  const wrap = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await fn(); } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-primary !px-4 !py-2.5 text-sm" disabled={!canPost} onClick={onUploadClick}>
          <Upload aria-hidden="true" className="h-4 w-4" /> Share a file
        </button>
        <button type="button" className="btn btn-ghost !px-4 !py-2.5 text-sm" disabled={!canPost || items.length === 0} onClick={onDownloadAll}>
          <Download aria-hidden="true" className="h-4 w-4" /> Download everything
        </button>
        <span className="ml-auto font-mono text-[0.6875rem] text-ink/45">Max {formatBytes(room.maxFileBytes)} per file</span>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-[10px] border border-dashed border-ink/20 px-5 py-10 text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-lime/25 text-ink"><Upload aria-hidden="true" className="h-5 w-5" /></span>
          <h3 className="display-3 mt-4 text-ink">Nothing shared yet</h3>
          <p className="mx-auto mt-2 max-w-[44ch] text-ink/65">Share the first file, link or note and everyone in the room will see it here.</p>
          <button type="button" className="btn btn-primary mt-5 !px-4 !py-2.5 text-sm" disabled={!canPost} onClick={onUploadClick}>
            <Plus aria-hidden="true" className="h-4 w-4" /> Share the first item
          </button>
        </div>
      ) : (
        <ul className="mt-6 space-y-2.5" aria-label="Shared items">
          {items.map((item, itemIndex) => (
            <li key={item.id} style={{ animationDelay: `${Math.min(itemIndex, 8) * 55}ms` }} className="screen-sunken list-item flex items-start gap-3 px-4 py-3.5 transition-transform hover:-translate-y-px">
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[7px] border border-ink/10 bg-screen text-ink/70">
                <ItemIcon kind={item.kind} />
              </span>
              <div className="min-w-0 flex-1">
                {item.kind === "note" ? (
                  <p className="whitespace-pre-wrap text-[0.9375rem] leading-relaxed text-ink">{item.body ?? item.title}</p>
                ) : (
                  <p className="truncate font-display text-[0.9375rem] font-medium text-ink">{item.title}</p>
                )}
                {item.kind === "link" && item.url && (
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-0.5 block truncate font-mono text-[0.75rem] text-blue underline-offset-4 hover:underline">
                    {item.url}
                  </a>
                )}
                <p className="mt-1 font-mono text-[0.6875rem] text-ink/45">
                  {item.authorName} · {new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  {item.kind === "file" && item.sizeBytes > 0 ? ` · ${formatBytes(item.sizeBytes)}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {item.kind !== "note" && (
                  <button type="button" onClick={() => onDownload(item)} aria-label={`Download ${item.title}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink/40">
                    <Download aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
                {(isMine(item) || isHost) && (
                  <button type="button" onClick={() => setDeleteTarget(item)} aria-label={`Remove ${item.title}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-red-500/60 hover:text-red-600">
                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 grid gap-6 border-t border-ink/10 pt-6 md:grid-cols-2">
        <form
          onSubmit={(e) => { e.preventDefault(); void wrap(async () => { const r = linkItemSchema.safeParse({ title: linkTitle, url: linkUrl }); if (!r.success) throw new Error(r.error.issues[0].message); await onAddLink(linkTitle, linkUrl); setLinkTitle(""); setLinkUrl(""); }); }}
          className="space-y-3"
        >
          <h3 className="display-3 text-ink">Add a link</h3>
          <div>
            <label htmlFor="link-title" className="sr-only">Link title</label>
            <input id="link-title" value={linkTitle} onChange={(e) => setLinkTitle(e.target.value)} placeholder="Title, e.g. Workshop slides" className={inputClass} disabled={!canPost} />
          </div>
          <div>
            <label htmlFor="link-url" className="sr-only">Web address</label>
            <input id="link-url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://…" className={inputClass} disabled={!canPost} inputMode="url" />
          </div>
          <button type="submit" className="btn btn-ghost !px-4 !py-2.5 text-sm" disabled={busy || !canPost}>
            <Link2 aria-hidden="true" className="h-4 w-4" /> Add link
          </button>
        </form>

        <form
          onSubmit={(e) => { e.preventDefault(); void wrap(async () => { const r = noteSchema.safeParse(noteBody); if (!r.success) throw new Error(r.error.issues[0].message); await onAddNote(noteBody); setNoteBody(""); }); }}
          className="space-y-3"
        >
          <h3 className="display-3 text-ink">Add a note</h3>
          <label htmlFor="note-body" className="sr-only">Note</label>
          <textarea id="note-body" value={noteBody} onChange={(e) => setNoteBody(e.target.value)} placeholder="Write something everyone should see…" rows={3} className={`${inputClass} resize-y`} disabled={!canPost} />
          <button type="submit" className="btn btn-ghost !px-4 !py-2.5 text-sm" disabled={busy || !canPost}>
            <StickyNote aria-hidden="true" className="h-4 w-4" /> Add note
          </button>
        </form>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove this item?"
        body={deleteTarget ? `“${deleteTarget.title}” will be removed from the room for everyone.` : ""}
        confirmLabel="Remove"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => { if (deleteTarget) onDelete(deleteTarget); setDeleteTarget(null); }}
      />
    </div>
  );
}

function ChatTab({
  room, me, messages, expired, isHost, onRefresh, broadcast, setError, setNotice,
}: {
  room: RoomRecord;
  me: DropUser;
  messages: RoomMessage[];
  expired: boolean;
  isHost: boolean;
  onRefresh: () => Promise<void>;
  broadcast: () => void;
  setError: (m: string) => void;
  setNotice: (m: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: "end" }); }, [messages.length]);

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    const check = messageSchema.safeParse(draft);
    if (!check.success) { setError(check.error.issues[0].message); return; }
    setBusy(true);
    try {
      await sendMessage(room.id, draft.trim(), me.displayName, me.id);
      setDraft("");
      broadcast();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the message.");
    } finally { setBusy(false); }
  };

  return (
    <div>
      <div className="max-h-[24rem] space-y-3 overflow-y-auto pr-1" aria-live="polite" aria-label="Room messages">
        {messages.length === 0 ? (
          <div className="rounded-[10px] border border-dashed border-ink/20 px-5 py-10 text-center">
            <MessageSquare aria-hidden="true" className="mx-auto h-6 w-6 text-ink/40" />
            <p className="mt-3 font-display font-medium text-ink">No messages yet</p>
            <p className="mt-1 text-ink/60">Say hello, or drop the first useful thing here.</p>
          </div>
        ) : (
          messages.map((message, messageIndex) => {
            const mine = message.authorUserId === me.id;
            return (
              <div key={message.id} style={{ animationDelay: `${Math.min(messageIndex, 6) * 60}ms` }} className={`chat-in flex gap-2.5 ${mine ? "flex-row-reverse" : ""}`}>
                <Avatar initials={initials(message.authorName)} tone={mine ? "lime" : "paper"} className="h-8 w-8 shrink-0 text-[10px]" />
                <div className={`max-w-[80%] rounded-[12px] border px-3.5 py-2.5 ${mine ? "border-lime/50 bg-lime/15" : "border-ink/10 bg-screen-2"}`}>
                  <p className="font-mono text-[0.625rem] tracking-wide text-ink/45">{message.authorName} · {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                  <p className="mt-1 whitespace-pre-wrap text-[0.9375rem] leading-snug text-ink">{message.body}</p>
                  {(mine || isHost) && (
                    <button
                      type="button"
                      className="mt-1.5 inline-flex items-center gap-1 font-display text-[0.75rem] font-medium text-ink/50 hover:text-red-600"
                      onClick={async () => { await deleteMessage(message.id); broadcast(); await onRefresh(); setNotice("Message removed."); }}
                    >
                      <Trash2 aria-hidden="true" className="h-3 w-3" /> Remove
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="mt-5 flex gap-2 border-t border-ink/10 pt-4">
        <label htmlFor="chat-draft" className="sr-only">Message the room</label>
        <input id="chat-draft" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={expired ? "This Circle has ended" : "Message everyone in the room…"} disabled={expired || busy} className={inputClass} maxLength={2000} />
        <button type="submit" className="btn btn-primary shrink-0 !px-4" disabled={expired || busy || !draft.trim()} aria-label="Send message">
          <Send aria-hidden="true" className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

function PeopleTab({ participants, me, isHost, presenceNames, onRemove }: {
  participants: ParticipantRecord[];
  me: DropUser;
  isHost: boolean;
  presenceNames: string[];
  onRemove: (p: ParticipantRecord) => void;
}) {
  const [target, setTarget] = useState<ParticipantRecord | null>(null);
  return (
    <div>
      <ul className="divide-y divide-ink/8" aria-label="People in this room">
        {participants.map((p, personIndex) => {
          const online = presenceNames.includes(p.displayName) || p.userId === me.id;
          return (
            <li key={p.id} style={{ animationDelay: `${Math.min(personIndex, 8) * 55}ms` }} className="list-item flex items-center gap-3 py-3.5">
              <Avatar initials={initials(p.displayName)} tone={p.role === "host" ? "lime" : "paper"} className="h-9 w-9 text-[11px]" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[0.9375rem] font-medium text-ink">
                  {p.displayName} {p.userId === me.id && <span className="text-ink/45">(you)</span>}
                </p>
                <p className="font-mono text-[0.6875rem] text-ink/45">
                  {p.role === "host" ? "Host" : "Guest"} · joined {new Date(p.joinedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
              <span className={`inline-flex items-center gap-1.5 font-mono text-[0.6875rem] ${online ? "text-emerald-600" : "text-ink/40"}`} aria-label={online ? "Online" : "Away"}>
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${online ? "presence-dot bg-emerald-500" : "bg-ink/25"}`} />
                {online ? "Online" : "Away"}
              </span>
              {isHost && p.userId !== me.id && (
                <button type="button" onClick={() => setTarget(p)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink hover:border-red-500/50 hover:text-red-600" aria-label={`Remove ${p.displayName}`}>
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <ConfirmDialog
        open={Boolean(target)}
        title="Remove this person?"
        body={target ? `${target.displayName} will leave the room and lose access to its content.` : ""}
        confirmLabel="Remove person"
        onCancel={() => setTarget(null)}
        onConfirm={() => { if (target) onRemove(target); setTarget(null); }}
      />
      <p className="sr-only"><MoreHorizontal aria-hidden="true" /></p>
    </div>
  );
}

function PollsTab({
  room, me, polls, expired, isHost, onRefresh, broadcast, setError,
}: {
  room: RoomRecord;
  me: DropUser;
  polls: Poll[];
  expired: boolean;
  isHost: boolean;
  onRefresh: () => Promise<void>;
  broadcast: () => void;
  setError: (m: string) => void;
}) {
  const [question, setQuestion] = useState("");
  const [optionLabels, setOptionLabels] = useState<string[]>(["", ""]);
  const [busy, setBusy] = useState(false);
  const [closeTarget, setCloseTarget] = useState<Poll | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const check = pollSchema.safeParse({ question, options: optionLabels });
    if (!check.success) { setError(check.error.issues[0].message); return; }
    setBusy(true);
    try {
      await createPoll(room.id, question.trim(), optionLabels.map((o) => o.trim()).filter(Boolean), me.displayName, me.id);
      setQuestion("");
      setOptionLabels(["", ""]);
      broadcast();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the poll.");
    } finally { setBusy(false); }
  };

  return (
    <div>
      <form onSubmit={submit} className="screen-sunken space-y-4 p-5">
        <h3 className="display-3 text-ink">Ask the room</h3>
        <div>
          <label htmlFor="poll-question" className="sr-only">Poll question</label>
          <input id="poll-question" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. Where should we meet next?" className={inputClass} disabled={expired} maxLength={240} />
        </div>
        <div className="space-y-2">
          {optionLabels.map((label, index) => (
            <div key={index} className="flex items-center gap-2">
              <label htmlFor={`poll-option-${index}`} className="sr-only">Option {index + 1}</label>
              <input
                id={`poll-option-${index}`}
                value={label}
                onChange={(e) => setOptionLabels((prev) => prev.map((v, i) => (i === index ? e.target.value : v)))}
                placeholder={`Option ${index + 1}`}
                className={inputClass}
                disabled={expired}
                maxLength={120}
              />
              {optionLabels.length > 2 && (
                <button type="button" onClick={() => setOptionLabels((prev) => prev.filter((_, i) => i !== index))} aria-label={`Remove option ${index + 1}`} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink">
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {optionLabels.length < 6 && (
            <button
              type="button"
              className="btn btn-ghost !px-4 !py-2.5 text-sm"
              disabled={expired}
              onClick={() => setOptionLabels((prev) => [...prev, ""])}
            >
              <Plus aria-hidden="true" className="h-4 w-4" /> Add option
            </button>
          )}
          <button type="submit" className="btn btn-primary !px-4 !py-2.5 text-sm" disabled={busy || expired}>
            <BarChart3 aria-hidden="true" className="h-4 w-4" /> Create poll
          </button>
        </div>
      </form>

      <div className="mt-6 space-y-4" aria-label="Polls">
        {polls.length === 0 ? (
          <p className="rounded-[10px] border border-dashed border-ink/20 px-5 py-8 text-center text-ink/60">No polls yet. Ask the room when you need a quick decision.</p>
        ) : (
          polls.map((poll, pollIndex) => {
            const total = poll.options.reduce((sum, o) => sum + o.votes, 0);
            return (
              <article key={poll.id} style={{ animationDelay: `${Math.min(pollIndex, 6) * 70}ms` }} className="screen-sunken list-item p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display text-[1.0625rem] font-semibold tracking-tight text-ink">{poll.question}</h4>
                    <p className="mt-0.5 font-mono text-[0.6875rem] text-ink/45">{poll.authorName} · {total} vote{total === 1 ? "" : "s"} · {poll.status === "open" ? "Open" : "Closed"}</p>
                  </div>
                  {(isHost || poll.authorUserId === me.id) && poll.status === "open" && (
                    <button type="button" className="btn btn-ghost !px-3.5 !py-2 text-sm" onClick={() => setCloseTarget(poll)}>
                      Close poll
                    </button>
                  )}
                </div>
                <div className="mt-4 space-y-2">
                  {poll.options.map((option) => {
                    const pct = total ? Math.round((option.votes / total) * 100) : 0;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={poll.status !== "open" || expired}
                        onClick={async () => {
                          try {
                            await votePoll(poll, option.id, me.id);
                            broadcast();
                            await onRefresh();
                          } catch (err) { setError(err instanceof Error ? err.message : "Could not vote."); }
                        }}
                        aria-pressed={option.votedByMe}
                        className={`relative w-full overflow-hidden rounded-[8px] border px-4 py-3 text-left transition-colors ${
                          option.votedByMe ? "border-lime bg-lime/20" : "border-ink/12 bg-screen hover:border-ink/35"
                        } disabled:cursor-not-allowed disabled:opacity-70`}
                      >
                        <span aria-hidden="true" className="poll-bar absolute inset-y-0 left-0 bg-lime/35" style={{ width: `${pct}%` }} />
                        <span className="relative flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 font-display text-[0.9375rem] font-medium text-ink">
                            {option.label}
                            {option.votedByMe && <Check aria-hidden="true" className="h-4 w-4 text-ink" />}
                          </span>
                          <span className="font-mono text-[0.75rem] text-ink/55">{option.votes} · {pct}%</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={Boolean(closeTarget)}
        title="Close this poll?"
        body="Voting stops and the result stays visible to the room."
        confirmLabel="Close poll"
        onCancel={() => setCloseTarget(null)}
        onConfirm={async () => {
          if (!closeTarget) return;
          await closePoll(closeTarget.id, room.id);
          setCloseTarget(null);
          broadcast();
          await onRefresh();
        }}
      />
    </div>
  );
}

export { AppShell };
