# Troubleshooting

## App

- **“Running in LOCAL PREVIEW mode” banner** — `.env.local` is missing/blank. Fill `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY`, restart `npm run dev`. Verify in the browser console: no warning = connected.
- **Landing page fine, `/app` 404s in production** — SPA rewrite missing. `vercel.json` in this repo fixes Vercel; other hosts need the same fallback to `index.html`.
- **QR link opens “invitation incomplete”** — the `?token=` part was stripped (some chat apps trim long URLs). Re-copy the full link, or use the 6-character code entry on `/app` with the host's session link… note: code-only entry needs the token too; copy the complete invitation URL.
- **Room says “not found”** — wrong domain (Site URL mismatch), expired room, or preview-mode data on another device.

## Auth

- **Guests “sign in again” errors** — anonymous sign-in is off: Supabase → Authentication → Providers → Anonymous sign-ins → enable.
- **Host sign-in loops back** — Site URL / redirect URLs in Supabase don't include your domain. Add `https://YOUR_DOMAIN/**`.
- **Email confirmation eats the session** — fine: after confirming, return via the link; `detectSessionInUrl` completes sign-in.

## Realtime

- **Updates only appear after refresh** — check the channel is subscribed (private channels need RLS-readable rows; you must be a participant). Confirm tables are in the `supabase_realtime` publication (migration does this).
- **Presence empty but people visible** — normal on first load; presence syncs shortly after join.

## Storage

- **Upload blocked / policy error** — bucket must be private `room-files`; re-run `supabase db push`. Confirm the room is still active (expired rooms reject uploads by design).
- **“larger than your plan allows”** — Free max is 25 MB per file. See `docs/PRODUCT_SPECIFICATION.md`.
- **Downloads 403** — signed URL expired (5 min). Re-open the download.

## Cleanup & payments

- **Expired rooms never disappear** — schedule `cleanup-expired` (cron secret). Test manually with `curl` from `docs/ENVIRONMENT_SETUP.md` Step 5. Stuck rooms show `cleanup_error` in the `rooms` table.
- **Webhook 503** — Razorpay secrets unset. That's intentional until merchant setup (`docs/RAZORPAY_SETUP.md`).
- **`npm run security` fails** — a secret pattern landed in `src/` or a populated env file exists. Remove it; never commit secrets.

## Build

- **Type errors after edit** — `npm run typecheck`; strict mode is on. Common: unused variables are errors.
- **Chunk-size warning** — informational. The app intentionally ships one bundle for simplicity.
