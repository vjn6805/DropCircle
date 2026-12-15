# Architecture

DropCircle is a React single-page app backed entirely by Supabase. There is no custom Node server: PostgreSQL + Row Level Security do authorization, Edge Functions do privileged writes, and Supabase Storage/Realtime du­plicate nothing.

## System map

```
Browser (React + Vite + Tailwind + GSAP)
  ├─ Landing page (route /) — the approved marketing site, unchanged
  ├─ App routes (/app, /app/create, /join/:code, /c/:code, /pricing, /auth, /account, /legal/*)
  ├─ Supabase JS client (publishable key) ──► Postgres via PostgREST (RLS enforced)
  │                                          ├─ Realtime (private room channels)
  │                                          └─ Storage (private bucket, signed URLs)
  └─ Edge Function "room-ops" (secret key, server-side)
        ├─ create / join / close / extend / revoke / new-invite / remove / export-urls
        └─ reads plan from subscriptions — never from the client
Edge Function "cleanup-expired" (cron) ──► storage + rows deleted, retryable
Edge Function "razorpay-webhook" ──► verifies signature, updates subscriptions
```

## Source layout

```
src/
  App.tsx                 approved landing page composition (route /)
  main.tsx                router entry
  app/                    router.tsx, AppShell (app chrome, dialogs, notices),
                          publicPages (pricing/legal), accountPages (auth/account)
  components/             landing-page sections (preserved) + RoomMocks, QrMark
  features/rooms/         CircleScreens: entry, create, join, room (Shared/Chat/People/Polls)
  features/polls/         poll data service
  services/               supabase client, auth, rooms, files, messages, realtime
  lib/                    config, entitlements (plan limits), validation (zod)
  anim/, theme.ts, content.ts   landing-page motion, theme, copy
supabase/
  migrations/             initial schema + RLS + storage policies
  functions/              room-ops, cleanup-expired, razorpay-webhook, _shared
  config.toml             local stack + anonymous auth
scripts/security-check.mjs
tests/unit/, src/lib/*.test.ts
```

## Design decisions

- **Two personas, one identity system.** Hosts use email auth; guests use Supabase anonymous auth. Both write `profiles` rows; `room_participants.role` separates host from guest inside a room.
- **The room code is a name, not a credential.** Joining requires the invitation secret (`?token=`), whose SHA-256 hash is the only thing stored. A known code with no secret cannot join, and membership is still required for every read/write.
- **Database as source of truth.** Realtime is a hint layer: any change refetches canonical rows, so duplicate/dropped events cannot corrupt the UI.
- **Plan limits live in one place.** `PLANS`/`PLAN_LIMITS` (client + Edge Function copies) are the only limit definitions; room rows snapshot limits at creation so mid-room plan changes cannot strand a live room.
- **Preview mode.** With no Supabase env values the app runs entirely in `localStorage`, clearly labelled. This keeps the repo runnable before any account exists, and is never used for real sharing.

## Expiry model

`rooms.expires_at` is server-set at creation. RLS helper `room_is_active()` checks both status and clock, so inserts stop the moment a room lapses even before cleanup runs. The `cleanup-expired` function then deletes storage objects and rows; failures leave the room in `deleting` for retry.

## Payments model

`subscriptions` rows (created by trigger) carry `plan` + `status`. Only `active`/`trialing` grant paid limits (`effectivePlan`). Razorpay webhooks are the only writer that can raise a plan; the browser can never self-upgrade. Until Razorpay secrets exist the webhook refuses work (503).
