<div align="center">

# DropCircle

**One QR. Everyone connected.**

A temporary shared room for people in the same room, at the same time.

Create a Circle, share its QR code, and everyone drops in files, photos,
links, notes, messages and polls — no app install, no guest accounts. When
the timer ends, the room closes and its content is deleted.

![DropCircle landing page — hero with the laptop and phone sequence](docs/images/hero.png)

</div>

> **Status:** v1.0.0 — the working product. The approved landing page is
> preserved at `/` and every call to action now opens the real app.
> With Supabase connected, people on different devices can create a
> Circle, join by QR/link, share files and chat live. Without keys the
> app runs in a clearly-labelled local preview mode. Paid checkout needs
> Razorpay merchant credentials (see [docs/RAZORPAY_SETUP.md](docs/RAZORPAY_SETUP.md)) —
> nothing is faked until then.

---

## Table of contents

- [What DropCircle is](#what-dropcircle-is)
- [How a Circle works](#how-a-circle-works)
- [What is inside a room](#what-is-inside-a-room)
- [Plans](#plans)
- [Routes](#routes)
- [Quick start](#quick-start)
- [Architecture](#architecture)
- [Security](#security)
- [Design system](#design-system)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [Testing and CI](#testing-and-ci)
- [Honest status](#honest-status)

---

## What DropCircle is

DropCircle solves one small, common problem: a group of people together for
a few hours needs **one shared place** — the slides, the photos, the link,
the question, the vote — without a permanent group chat, a file drive, or
five different threads.

One person creates a temporary room called a **Circle**. Everyone else
scans the QR code (or opens the link) and joins in the browser as a guest
with a display name. Inside, the group shares files, links, notes,
messages and polls, and watches the same room update live. When the expiry
ends, the room locks and its content is deleted automatically.

**Core idea:** *One QR code. One shared temporary space. Zero permanent
groups.*

## How a Circle works

1. **Create** — name the room, add an optional description, pick how long
   it lives (Free: up to 2 hours), optional password (Pro/Host). The server
   generates a 6-character code plus a high-entropy invitation secret; only
   the secret's hash is stored.
2. **Share** — show the real QR code (generated from the invitation URL),
   copy the link, or send it anywhere. The URL looks like
   `https://your-domain.com/join/CODE?token=SECRET`.
3. **Join** — the guest's browser validates the invitation, checks expiry,
   capacity and password, asks for a display name, creates an anonymous
   identity, and lands in the room. No account, no install.
4. **Collaborate** — files, links, notes, chat and polls update live for
   everyone via Supabase Realtime; the database stays the source of truth.
5. **Expire** — the server clock decides. Joins, uploads, messages and
   votes stop; a scheduled cleanup job deletes storage objects and records.

## What is inside a room

- **Header** — room name, code, live countdown, participant count,
  storage quota bar, QR dialog, copy-link, settings.
- **Shared** — files (private storage, signed download URLs, 25 MB/file on
  Free), links, notes. Author + time + size on every row; author or host
  can remove. “Download everything” builds a ZIP with a manifest (files +
  links + notes).
- **Chat** — realtime messages with length caps and delete for author/host.
- **People** — roster with host badge and online presence; join/leave
  notices; host can remove people, revoke/replace the invitation, extend
  (within plan) or close the room.
- **Polls** — 2–6 options, one vote per person (changeable), live
  percentages, closable by host/author.
- **Empty states, loading states, confirmations** for every destructive
  action, and honest error messages with retry where it matters.

## Plans

Guests never pay. Limits are defined once (`src/lib/entitlements.ts` and
its Edge Function copy), snapshotted into each room at creation, and
enforced server-side — the browser can never raise its own limits.

| Plan | Price | People | Storage | Max file | Max life | Extras |
| --- | --- | --- | --- | --- | --- | --- |
| **Free** | ₹0 | 5 | 250 MB | 25 MB | 2 hours | files, notes, links, chat, polls |
| **Circle Pro** | ₹149/mo | 25 | 5 GB | 100 MB | 24 hours | password rooms, ZIP export, custom appearance |
| **Circle Host** | ₹499/mo | 100 | 20 GB | 250 MB | 7 days | multiple rooms, branding, moderation, insights |

Subscription state (`free/trialing/active/past_due/cancelled/expired`)
lives in the `subscriptions` table; only `active`/`trialing` grant paid
limits. Razorpay is the payment provider — the webhook is implemented and
signature-verified; checkout activates when merchant keys are added
([docs/RAZORPAY_SETUP.md](docs/RAZORPAY_SETUP.md)). Until then everyone
stays on Free and the UI says so plainly.

## Routes

| Route | What it is |
| --- | --- |
| `/` | The approved landing page (preserved, CTAs wired to the app) |
| `/app` | App entry — create or join with a code |
| `/app/create` | Create a Circle |
| `/join/:code?token=…` | Guest join (validates invitation) |
| `/c/:code` | The active Circle |
| `/pricing` | Plans |
| `/auth` | Host sign-in / sign-up |
| `/account` | Host account + plan |
| `/legal/privacy`, `/legal/terms` | Legal pages |

![The landing page on a phone, dark theme](docs/images/mobile.png)

## Quick start

### Preview mode (no keys, 1 minute)

```bash
npm install
npm run dev   # http://127.0.0.1:5173
```

Rooms live in your browser only — enough to try every screen.

### Real rooms (Supabase, ~10 minutes)

Follow **[docs/ENVIRONMENT_SETUP.md](docs/ENVIRONMENT_SETUP.md)** — it is
written for someone who has never used Supabase: where to click, which key
is which, anonymous auth, migrations, functions, cron, Vercel, Razorpay.

Short version:

```bash
supabase link --project-ref YOUR_REF
supabase db push
supabase functions deploy room-ops cleanup-expired razorpay-webhook
# .env.local:
# VITE_SUPABASE_URL=https://YOUR_REF.supabase.co
# VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
npm run dev
```

## Architecture

React + TypeScript + Vite + Tailwind v4 + GSAP on the front; Supabase
(PostgreSQL, Auth, Realtime, Storage, Edge Functions, Cron) on the back.
No custom Node server, no Redis/Kafka/Docker.

- **Room code ≠ credential.** Joining needs the invitation secret; only its
  SHA-256 hash is stored. Every read/write still requires a
  `room_participants` row — enforced by Postgres Row Level Security.
- **Expiry is a server fact.** RLS checks status *and* clock, so expired
  rooms reject writes immediately; cleanup then deletes content.
- **Realtime is a hint layer.** Broadcast/presence/plumbing events trigger
  refetches of canonical rows — dropped events can't corrupt state.
- **Plans are server state.** `room-ops` reads the host's subscription row
  (never the client) and snapshots limits into the room.

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) ·
[docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) ·
[docs/SECURITY.md](docs/SECURITY.md)

## Security

- RLS on **every** table with narrow membership policies; private storage
  bucket with member-only, room-scoped policies and signed URLs.
- Host/guest role separation in SQL **and** in Edge Functions.
- Upload guards: executable extensions blocked, MIME/size checks, quota
  enforcement, random storage paths.
- Safe rendering of user content (React escaping, http(s)-only links).
- No secret keys in the frontend — enforced by `npm run security` in CI.
- Honest limitations are documented in [docs/SECURITY.md](docs/SECURITY.md).

## Design system

The approved landing identity carries through the whole app:

- **Colours:** ink `#101827`, midnight `#18283D`, paper `#F4F5F2`, blue
  `#5B8CFF`, lime `#B9F36A`. Light/dark themes swap tokens; brand bands
  stay pinned.
- **Type:** Bricolage Grotesque (display), Newsreader (serif body),
  JetBrains Mono (labels).
- **Feel:** warm paper, dotted notebook background, subtle borders,
  editorial hierarchy — no purple gradients, no glassmorphism, no
  template dashboard.
- **Motion:** the landing page keeps its GSAP scroll story; the app uses
  quiet transitions and respects `prefers-reduced-motion`.

## Project structure

```
src/
  App.tsx                  approved landing page (route /)
  app/                     router, shell, pricing/legal, auth/account pages
  components/              landing sections (preserved) + room mocks
  features/rooms/          entry, create, join, room screens
  features/polls/          poll service
  services/                supabase client, auth, rooms, files, messages, realtime
  lib/                     config, entitlements, validation (+ tests)
supabase/
  migrations/              schema + RLS + storage policies
  functions/               room-ops, cleanup-expired, razorpay-webhook
  config.toml              local stack config (anonymous auth on)
docs/                      setup, architecture, security, deployment, … guides
tests/unit/                unit tests
scripts/security-check.mjs secret/RLS scanner
.github/workflows/ci.yml   typecheck + tests + security + build
```

## Documentation

| Guide | For |
| --- | --- |
| [docs/YOUR_SETUP_GUIDE.md](docs/YOUR_SETUP_GUIDE.md) | Plain step-by-step: accounts to create, keys to copy, where each key goes |
| [docs/ENVIRONMENT_SETUP.md](docs/ENVIRONMENT_SETUP.md) | First-time Supabase/Vercel/Razorpay setup, every key explained |
| [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) | Backend services in depth |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System design and decisions |
| [docs/PRODUCT_SPECIFICATION.md](docs/PRODUCT_SPECIFICATION.md) | Product behaviour and plan limits |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Tables, constraints, RLS model |
| [docs/SECURITY.md](docs/SECURITY.md) | Threats, controls, honest limits |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Deploy steps + smoke-test checklist |
| [docs/VERCEL_SETUP.md](docs/VERCEL_SETUP.md) | Frontend hosting |
| [docs/RAZORPAY_SETUP.md](docs/RAZORPAY_SETUP.md) | Payments activation |
| [docs/LOCAL_DEVELOPMENT.md](docs/LOCAL_DEVELOPMENT.md) | Running and scripts |
| [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) | Common errors and fixes |
| [docs/PRIVACY_AND_DATA_RETENTION.md](docs/PRIVACY_AND_DATA_RETENTION.md) | Retention by data type |
| [docs/GITHUB_RELEASES.md](docs/GITHUB_RELEASES.md) | Release process |

## Testing and CI

```bash
npm test            # 15 unit tests: entitlements, validation, upload guards
npm run security    # secret scan + RLS/private-bucket assertions
npm run typecheck   # strict TypeScript
npm run build       # production build
```

GitHub Actions runs all four on every push/PR (`.github/workflows/ci.yml`).
See [docs/SECURITY.md](docs/SECURITY.md) for what is and isn't covered yet.

## Honest status

- **Works now (with Supabase keys):** create/join by QR or link, live
  participants, files/links/notes/chat/polls, quotas, server-side expiry,
  cleanup job, host settings, dark mode, responsive UI.
- **Needs your accounts/keys (5–10 min each):** Supabase project (real
  multi-device rooms), Vercel (public URL), Razorpay merchant (paid
  checkout). Exact steps: [docs/ENVIRONMENT_SETUP.md](docs/ENVIRONMENT_SETUP.md).
- **Not faked:** payments stay off until Razorpay is configured; no
  testimonials or user counts anywhere; preview mode is labelled.
- **Known limits:** room passwords use salted SHA-256 (fine for low-value
  room passwords); add per-IP rate limiting before a big public push.
  Details in [docs/SECURITY.md](docs/SECURITY.md).

---

<p align="center">
  <b>DropCircle</b> · One QR. Everyone connected.<br>
  © 2026 DropCircle
</p>
