# Product specification

**DropCircle — “One QR. Everyone connected.”**

A temporary shared room for people who are together right now. One person creates a Circle; everyone else scans its QR code (or opens the link) and lands in the same browser-based room. No app install, no guest accounts. When the timer ends, the room closes and its content is deleted.

## Who it is for

Classrooms, workshops, hackathons, events, group projects, trips, family evenings — any group that needs one shared place for the next few hours instead of a permanent group chat.

## Core loop

1. **Create** — name, optional description, lifetime, optional password (paid plans).
2. **Share** — show the QR code, send the link, or read out the 6-character code.
3. **Join** — guest picks a display name (and password if set); anonymous identity is created automatically.
4. **Collaborate** — files, links, notes, chat and polls in one timeline, live for everyone.
5. **Expire** — timer ends → room locks → content deleted on a schedule. Download everything (Pro+) before it ends.

## Plans (central entitlements, server-enforced)

|  | Free ₹0 | Circle Pro ₹149/mo | Circle Host ₹499/mo |
| --- | --- | --- | --- |
| People per room | 5 (incl. host) | 25 | 100 |
| Total storage | 250 MB | 5 GB | 20 GB |
| Max single file | 25 MB | 100 MB | 250 MB |
| Max room life | 2 hours | 24 hours | 7 days |
| Password rooms | — | ✓ | ✓ |
| ZIP export | — | ✓ | ✓ |
| Custom appearance | — | ✓ | ✓ |
| Multiple live rooms | 1 | 1 | ✓ |
| Branding / moderation / insights | — | — | ✓ |

Limits live in one place (`src/lib/entitlements.ts` + Edge Function copy) and are snapshotted into each room row at creation.

## Rooms contain

- **Header:** name, code, live countdown, participant count, quota bar, QR + copy-link + settings.
- **Shared:** files (private storage, signed downloads), links, notes — author, time, size, delete rules (author or host).
- **Chat:** realtime messages with length caps.
- **People:** roster, host badge, online presence, join/leave notices. Host can remove people.
- **Polls:** 2–6 options, one vote per person (changeable), live percentages, host/author can close.

## Rules that never bend

- Room code alone never grants access; the invitation secret does, and only its hash is stored.
- Expiry is decided by the server clock (RLS), never the browser timer.
- Guests never need accounts; hosts optionally do.
- No fake data: participants, counts and files in the app are always real rows.
- Paid limits come from the `subscriptions` table. No browser-side upgrade path exists.

## Out of scope (by design)

Native apps, WhatsApp/Drive replacement, permanent groups, AI features, executable uploads, public file links.
