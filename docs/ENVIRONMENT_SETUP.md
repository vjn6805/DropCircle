# Environment setup — start to finish

This guide assumes you have **never used Supabase, Vercel or Razorpay**. It explains every key and where it belongs.
If you only do Step 1 (Supabase), the app already runs with real rooms. Vercel and Razorpay are optional later steps.

You do **not** need any keys to run the app locally in preview mode: copy `.env.example` to `.env.local` and leave the values blank.
Rooms then live in your browser only (one device). Everything below is how to make them real.

---

## The big picture (30 seconds)

| Service | What it does for DropCircle | When you need it |
| --- | --- | --- |
| Supabase | Database, accounts, realtime, file storage, cleanup jobs | To share rooms between devices |
| Vercel | Hosts the website (`/` landing page + `/app`) | To publish a public URL |
| Razorpay | Payments for Circle Pro / Circle Host (₹149 / ₹499) | Only when you sell paid plans |

**Public key vs secret key — the one rule to remember:**

- A **publishable (public) key** is safe to put in the browser. It only identifies your project. Security comes from database rules (RLS) and the server functions, not from hiding this key. DropCircle uses it as `VITE_SUPABASE_PUBLISHABLE_KEY`.
- A **secret / service-role key** bypasses all rules. It must **never** go in frontend code, never in a `VITE_` variable, and never in git. Supabase Edge Functions get it automatically on their server.
- Razorpay has the same split: `KEY_ID` is public-ish, `KEY_SECRET` and the webhook secret are server-only.

---

## Step 1 — Create the Supabase project (10 minutes)

1. Open **https://supabase.com** and click **Start your project** → create a free account (GitHub login works).
2. Click **New project**. Name it `dropcircle`. Pick a region near your users (e.g. `South Asia (Mumbai)` for India).
3. Set a strong database password and **save it in your password manager**. You will rarely need it.
4. Wait ~1 minute for the project to finish provisioning.
5. In the left menu, open **Project Settings → API** (newer dashboards: **Settings → API Keys**). You will see:
   - **Project URL** — looks like `https://abcd1234efgh.supabase.co`. Copy it.
   - **Publishable key** (`sb_publishable_…`) or **anon/public key** — copy it.
   - **Secret key** (`sb_secret_…`) or **service_role key** — copy it **only into the server** (Step 4). Never into the app.

Official help: https://supabase.com/docs/guides/getting-started

### 1a. Turn on anonymous (guest) sign-in

Guests must join without an account, so anonymous auth is required.

1. Go to **Authentication → Sign In / Providers**.
2. Find **Anonymous sign-ins**, open it, and turn it **on**.
3. Save. Also under **Authentication → URL Configuration**, set **Site URL** to your site URL (local: `http://127.0.0.1:5173`, later your Vercel domain) and add that domain to **Redirect URLs**.

Docs: https://supabase.com/docs/guides/auth/sign-in-methods/anonymous

### 1b. Run the database setup (one command)

DropCircle ships SQL migrations and a `supabase/config.toml` in this repo. The easiest path is the Supabase CLI:

```bash
npm install -g supabase        # or: npx supabase ...
supabase login                 # opens the browser once
supabase link --project-ref YOUR_REF   # YOUR_REF is the letters in your Project URL
supabase db push               # creates every table, rule and the private storage bucket
```

`YOUR_REF` is the subdomain of your Project URL (`https://YOUR_REF.supabase.co`).

Prefer the dashboard? Open **SQL Editor → New query**, paste the contents of
`supabase/migrations/20260101000000_initial_schema.sql`, and run it. Then create the bucket manually:
**Storage → New bucket → name `room-files` → make sure “Public bucket” is OFF**. The migration already creates it private, so the dashboard path is only a fallback.

### 1c. Realtime

The migration adds the room tables to the `supabase_realtime` publication, which is what makes live updates work.
No extra dashboard work is needed. If tables ever show no live updates, check **Database → Publications → supabase_realtime**.

### 1d. Deploy the server functions

```bash
supabase functions deploy room-ops
supabase functions deploy cleanup-expired
supabase functions deploy razorpay-webhook
```

`room-ops` creates rooms, validates invitations, closes/extends rooms and issues download links.
`cleanup-expired` deletes expired rooms (Step 5). `razorpay-webhook` is inert until payments exist.

### 1e. Put the two frontend values in `.env.local`

Copy `.env.local.example` to `.env.local` in the project root:

```ini
VITE_SUPABASE_URL=https://YOUR_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

Then run the app:

```bash
npm install
npm run dev
```

Open http://127.0.0.1:5173 → **Create a Circle**. It now works across devices.

> Where does the secret key go? **Nowhere in this repo.** Supabase injects `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` into Edge Functions automatically. You only set extra secrets (Step 5) with `supabase secrets set NAME=value`.

---

## Step 2 — Publish on Vercel (optional, 5 minutes)

1. Open **https://vercel.com**, sign up, and **Import** this GitHub repository.
2. Framework preset: **Vite**. Build command `npm run build`, output `dist` (Vercel detects these).
3. Under **Environment Variables** (Production and Preview), add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Deploy. `vercel.json` in this repo already rewrites every path to `index.html`, so `/app`, `/join/XYZ`, `/c/XYZ` work as deep links.
5. Back in Supabase → **Authentication → URL Configuration**, set **Site URL** to your `*.vercel.app` domain and add `https://YOUR_DOMAIN/**` to Redirect URLs, so sign-in links return to the right place.

Docs: https://vercel.com/docs/projects/project-configuration/environment-variables

---

## Step 3 — (Optional) Turn on payments with Razorpay

Only needed to sell Circle Pro / Circle Host. The entitlement system works without it; nothing fake is charged.

1. Create a Razorpay account at **https://razorpay.com** (business onboarding, KYC) and switch to **Live mode** when ready.
2. **Settings → API Keys** → generate a key pair. You get a public `KEY_ID` (like `rzp_live_…`) and a secret.
3. **Settings → Webhooks** → add endpoint `https://YOUR_REF.supabase.co/functions/v1/razorpay-webhook` with a webhook secret you invent, subscribed to subscription/payment events.
4. Set the three server secrets (never in the frontend):

```bash
supabase secrets set RAZORPAY_KEY_ID=rzp_live_YOUR_ID
supabase secrets set RAZORPAY_KEY_SECRET=YOUR_SECRET
supabase secrets set RAZORPAY_WEBHOOK_SECRET=YOUR_WEBHOOK_SECRET
```

5. Create Pro/Host subscription plans in the Razorpay dashboard and note their plan IDs for checkout linking.
6. Redeploy: `supabase functions deploy razorpay-webhook`.

Until these exist, the app shows “payments not configured yet” and keeps everyone on Free — never a fake success.

Docs: https://razorpay.com/docs/payments/server-integration/nodejs/payment-gateway/ | Subscriptions: https://razorpay.com/docs/subscriptions/

---

## Step 4 — Where every variable belongs

| Variable | Where | Safe in browser? |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `.env.local` / Vercel | Yes |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env.local` / Vercel | Yes |
| `SUPABASE_SECRET_KEY` / service-role key | Edge Functions only (automatic) | **Never** |
| `RAZORPAY_KEY_ID` | Supabase secrets | Server only (here) |
| `RAZORPAY_KEY_SECRET` | Supabase secrets | **Never** |
| `RAZORPAY_WEBHOOK_SECRET` | Supabase secrets | **Never** |
| `CRON_SECRET` | Supabase secrets / cron header | Server only |

`.gitignore` already blocks `.env`, `.env.local` and `.env.production`. The security check (`npm run security`) fails the build if a secret ever lands in frontend code.

---

## Step 5 — Automatic cleanup of expired rooms

Expired rooms must actually delete their files, not just look closed.

1. Deploy the function (1d).
2. Set a secret only the scheduler knows:

```bash
supabase secrets set CRON_SECRET=a-long-random-string
```

3. Schedule it. Supabase Cron lives in the database: **Database → Cron Jobs** (or `pg_cron` SQL). Create a job every 15 minutes that calls the function over HTTP with header `x-cron-secret: YOUR_SECRET`. Manual test anytime:

```bash
curl -X POST https://YOUR_REF.supabase.co/functions/v1/cleanup-expired \
  -H "x-cron-secret: YOUR_SECRET"
```

The function marks expired rooms, deletes every storage object under the room, removes the records, and stamps `cleanup_completed_at`. If a run fails mid-room, the room stays in `deleting` and the next run retries it — no orphan behaviour.

Reference: https://supabase.com/docs/guides/cron

---

## Quick troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| “Supabase is not configured” / preview mode banner | `.env.local` missing or blank | Fill both `VITE_` values, restart `npm run dev` |
| Guests cannot join (“sign in again”) | Anonymous sign-in off | Authentication → Providers → Anonymous, on |
| Rooms created but second device sees nothing | Preview mode on one device | Both devices need the deployed build with the same env |
| QR link opens but room “not found” | Wrong domain in Site URL | Set Site URL + redirect URLs (Steps 1a / 2) |
| Uploads fail with policy error | Storage RLS or bucket missing | Re-run `supabase db push`; confirm private `room-files` bucket |
| Webhook returns 503 “not configured” | Razorpay secrets unset | Step 3 |
| Cleanup never runs | No cron job / wrong secret | Step 5 |

More in `docs/TROUBLESHOOTING.md`.
