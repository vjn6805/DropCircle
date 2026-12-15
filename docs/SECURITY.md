# Security

Security is a database property here, not a UI promise. The browser can be ignored entirely and the rules still hold.

## Threat model (plainly)

- A stranger who knows a 6-character room code.
- A guest trying to close a room, extend it, delete others' files, or read another room.
- A user forging a "Pro" plan in the browser.
- Uploads of executables or oversized files.
- Leaked keys in frontend code or git.

## Controls

| Risk | Control |
| --- | --- |
| Code-only access | Joining needs the invitation secret; only its SHA-256 hash is stored. Membership rows gate every read/write. |
| Cross-room access | RLS helpers (`is_room_member`, `room_is_active`) are used by table and storage policies. |
| Guest privilege escalation | Host-only actions (close, extend, revoke, remove, poll close) check `host_user_id` in SQL policies and again in the Edge Function. |
| Fake subscriptions | Plans are read from `subscriptions` server-side; only `active`/`trialing` grant paid limits. Razorpay webhook signature verified before any write. |
| Expiry bypass | `room_is_active()` checks status + server clock inside RLS; the countdown timer is display-only. |
| Executable uploads | Extension blocklist + MIME checks client-side, storage RLS, private bucket, signed URLs; original names never used as paths. |
| XSS from shared content | React escaping everywhere; link URLs validated to http(s) (`safeExternalUrl`); no `dangerouslySetInnerHTML`. |
| Secret leakage | No secret keys in `VITE_` vars; `npm run security` fails CI if secret patterns appear in `src/`; env files gitignored; Vercel headers set (`nosniff`, frame, referrer). |
| Abuse / spam | Message/note/poll length caps in zod **and** SQL checks; one vote per user per poll (unique constraint). |

## Automated checks shipped in this repo

- `npm run security` — scans frontend source for secret patterns, verifies RLS is enabled on all tables, bucket is private, no populated env files.
- `npm test` — plan/validation unit tests (15 tests): limits, effective-plan downgrade rules, upload type/size guards, link scheme safety.
- CI (`.github/workflows/ci.yml`) runs typecheck, tests, security check and build on every push/PR.

## Honest limitations

- Passwords for password-protected rooms use salted SHA-256 in the Edge Function. This is acceptable for a low-value room password but is **not** a password vault; migrate to argon2/bcrypt before marketing password rooms as high-security.
- Rate limiting currently relies on Supabase platform protections plus input caps. Add per-IP throttling (Edge Function or Cloudflare Turnstile) before a public launch push.
- Backups are provider-managed (Supabase). Deleted-room guarantees cover live tables/storage; provider backup retention is documented in `docs/PRIVACY_AND_DATA_RETENTION.md`.
- Local preview mode stores data in the browser and is for trying the UI only — it is labelled as such everywhere it appears.

## Reporting

Found a hole? Open a private security advisory on the GitHub repository rather than a public issue.
