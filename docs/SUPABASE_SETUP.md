# Supabase setup

Supabase is DropCircle's entire backend: PostgreSQL (rooms, people, messages, polls), Auth (host accounts + anonymous guests), Realtime (live updates), Storage (private files) and Edge Functions (room creation, joins, cleanup, payments webhook).

**Official docs:** https://supabase.com/docs · **Dashboard:** https://supabase.com/dashboard

## Why Supabase fits this product

- One Postgres database, no separate server to run.
- Row Level Security enforces *who may see what* inside the database itself, even if a client misbehaves.
- Anonymous auth gives every guest a real, reload-proof identity without a password.
- Private storage + signed URLs keep files unguessable.

## Create the project

1. https://supabase.com → **Start your project** → sign up (GitHub login is fine).
2. **New project** → name `dropcircle`, region near your users, strong DB password (save it).
3. Wait for provisioning, then open **Project Settings → API**:
   - **Project URL** `https://YOUR_REF.supabase.co`
   - **Publishable key** `sb_publishable_…` → goes in `VITE_SUPABASE_PUBLISHABLE_KEY`
   - **Secret / service-role key** `sb_secret_…` → **server only**, never in the app or git.

Full written pass (auth, realtime, cron, every variable): `docs/ENVIRONMENT_SETUP.md`.

## Apply the schema

```bash
npm i -g supabase
supabase login
supabase link --project-ref YOUR_REF
supabase db push
supabase functions deploy room-ops cleanup-expired razorpay-webhook
```

The migration (`supabase/migrations/20260101000000_initial_schema.sql`) creates:

- Tables: `profiles`, `subscriptions`, `rooms`, `room_invites`, `room_participants`, `room_items`, `room_messages`, `polls`, `poll_options`, `poll_votes`, `usage_records`.
- Indexes, check constraints, cascades.
- RLS enabled on **every** table with narrow membership policies (a user can touch a room only through a `room_participants` row; the room code alone grants nothing).
- A **private** `room-files` bucket with member-only read/upload policies keyed by room folder.
- Realtime publication entries for live `postgres_changes`.
- A trigger that creates a profile + free subscription for every new auth user.

Schema reference: `docs/DATABASE_SCHEMA.md`.

## Authentication

- **Hosts:** email + password (`/auth`). A `subscriptions` row is created with plan `free`.
- **Guests:** anonymous sign-in (`signInAnonymously`). Identity persists in the browser via Supabase session storage, so a refresh keeps the same participant. Enable it under **Authentication → Providers → Anonymous sign-ins**.
- **URL configuration:** set **Site URL** to your live domain and add that domain (`https://…/**`) plus `http://127.0.0.1:5173/**` for local dev to **Redirect URLs**.

## Realtime

Clients subscribe to a private channel `room:<roomId>` using Broadcast (join/leave hints), Presence (who is online) and `postgres_changes` (the source of truth — the UI refetches on any change). RLS also gates `postgres_changes`, so strangers cannot subscribe to a room they are not in.

## Storage

Bucket `room-files`, **public = false**. Objects live at `<roomId>/<userId>/<random-name>`. Downloads use signed URLs (5-minute expiry for single files, 1 hour inside exports). The bucket size limit in `supabase/config.toml` is 250 MiB; per-file and per-room quotas are enforced in app + function code from the plan table.

## Edge Functions

| Function | Job |
| --- | --- |
| `room-ops` | Create room (plan limits, code + hashed invite secret, host participant), join (secret + password + capacity checks), close, extend, revoke/new invite, remove participant, signed export URLs. Runs with the secret key after verifying the caller's token. |
| `cleanup-expired` | Periodic job: expire due rooms, delete storage objects, delete records, stamp completion; failures stay retryable. |
| `razorpay-webhook` | Verifies Razorpay signatures, then updates the `subscriptions` row. Returns 503 until Razorpay secrets exist — no fake paid state. |

## Cron

Schedule `cleanup-expired` every ~15 minutes (Dashboard → Database → Cron Jobs, HTTP request with header `x-cron-secret`). See `docs/ENVIRONMENT_SETUP.md` Step 5.

## Local development with Supabase CLI (optional)

`supabase/config.toml` is included, so `supabase start` runs a full local stack. The hosted free project is the simpler path for a first launch; use local only if you want offline DB work.
