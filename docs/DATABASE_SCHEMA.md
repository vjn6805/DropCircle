# Database schema

PostgreSQL via Supabase. Migration: `supabase/migrations/20260101000000_initial_schema.sql`. Row Level Security is enabled on every table; there are no permissive policies.

## Tables

| Table | Purpose | Key columns |
| --- | --- | --- |
| `profiles` | One row per auth user (host account or anonymous guest) | `id` (FK auth.users), `display_name`, `is_guest` |
| `subscriptions` | Entitlement source of truth | `user_id` unique, `plan` (`free`/`pro`/`host`), `status` (`free`/`trialing`/`active`/`past_due`/`cancelled`/`expired`), provider ids |
| `rooms` | A Circle | `code` unique 6-char, `host_user_id`, `plan_snapshot`, `max_participants`, `max_storage_bytes`, `max_file_bytes`, `password_hash`, `status` (`active`/`expired`/`deleting`/`deleted`), `expires_at`, cleanup stamps |
| `room_invites` | QR/link credential | `secret_hash` (SHA-256 only), `revoked_at` |
| `room_participants` | Membership + role | unique (`room_id`,`user_id`), `role` host/guest, `left_at` |
| `room_items` | Files, links, notes timeline | `kind`, `storage_path`, `mime_type`, `size_bytes`, `deleted_at` |
| `room_messages` | Chat | `body` 1–2000 chars |
| `polls` / `poll_options` / `poll_votes` | Polls | vote unique per (`poll_id`,`user_id`) |
| `usage_records` | Storage accounting ledger | `bytes`, `kind` |

## Constraints worth knowing

- Room name 1–80 chars; message body 1–2000; note body ≤ 5000 (checked in SQL and in zod).
- `expires_at > created_at`; participant/file/storage limits are positive checks.
- Cascades: deleting a room removes its invites, participants, items, messages, polls, votes and usage rows. Deleting an auth user cascades their profile/subscription/participation.
- Indexes on every foreign key and on `(room_id, created_at)` timelines.

## Security model in SQL

- Helper functions (all `security definer`, fixed `search_path`): `is_room_member`, `is_room_host`, `room_status`, `room_expires_at`, `room_is_active` (status **and** clock).
- Reads require a live `room_participants` row. Writes additionally require the room to be active — expired rooms reject inserts at the database even if a client tries.
- Authors (or the host) may delete their items/messages; only the host updates a room or closes a poll; votes are insert-or-update-self with a unique constraint.
- `subscriptions` is read-self only; writes happen in Edge Functions with the secret key after server verification.

## Storage

Bucket `room-files` is **private**. Object paths are `<roomId>/<userId>/<uuid>-<safe-name>` — never the original filename. Policies parse the first path segment as the room UUID and reuse the same membership/activity helpers. Downloads are signed URLs (5 min single file).

## Lifecycle states

`active → expired → deleting → deleted`. Cleanup stamps `cleanup_started_at`, `cleanup_completed_at`, `cleanup_error`, so a failed run is visible and retryable instead of silent.

## Plan snapshots

On creation the Edge Function copies the host's current limits into the room row. Changing plans therefore never shrinks a live room; new rooms pick up new limits.
