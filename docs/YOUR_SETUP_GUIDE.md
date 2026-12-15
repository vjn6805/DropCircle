# Your setup guide — accounts and keys, step by step

Read this file first. It tells you what you must create.
It tells you where each key goes. It tells you what you must not share.

Simple rule first:

- **You do nothing to run the app on your own computer.** The app runs now in local preview mode. Rooms stay in that one browser. A second phone cannot join in this mode.
- **Supabase makes rooms real.** One free Supabase account is enough. After this step, two phones can join the same room.
- **Vercel publishes the site.** This is step two. Do it after Supabase works.
- **Razorpay takes money.** This is step three. Do it only when you want to sell Pro and Host plans. The app works without it.

You do not need a custom domain. A free `*.vercel.app` address is enough for the first launch.

---

## 1. What you need from your side

| What | Why you need it | Cost | When |
| --- | --- | --- | --- |
| GitHub account | Holds the code. Vercel reads the code from here. | Free | You already have this. The repo is `vjn6805/DropCircle`. |
| Supabase account + project | Database, sign-in, file storage, live updates, cleanup jobs | Free plan is enough to start | Step 2 below. **Required for real sharing.** |
| Supabase CLI on your computer | One command puts the database tables and server functions in place | Free | Step 2 below |
| Vercel account | Puts the website on the public internet | Free plan is enough | Step 3 below. After Supabase works. |
| Razorpay merchant account | Takes payments for Pro (₹149) and Host (₹499) | Free to open. You need KYC papers. | Step 4 below. Optional and later. |
| A password manager (optional) | Saves passwords and secret keys safely | Free options exist | Use it for every password and secret below |

Total time: about 20 minutes for Supabase. About 5 minutes for Vercel.

---

## 2. Supabase — create the project and add the two keys

### 2.1 Create the account and the project

1. Open https://supabase.com in your browser.
2. Click **Start your project**. Sign up with GitHub. This is the fastest way.
3. Click **New project**.
4. Name it `dropcircle`.
5. Pick a region near your users. For India, pick **South Asia (Mumbai)**.
6. Set a strong database password. Save it in your password manager. You will use it rarely.
7. Click **Create new project**. Wait about 1 minute. The project is ready when the dashboard opens.

### 2.2 Copy the two public values (these go in the app)

1. In the left menu, open **Project Settings → API**.
   - On a new dashboard this can be **Settings → API Keys**.
2. Copy the **Project URL**. It looks like `https://abcd1234efgh.supabase.co`.
   - The letters `abcd1234efgh` are your project reference.
3. Copy the **publishable key**. It starts with `sb_publishable_`.
   - On an old dashboard this is called the **anon public key**.
4. You will also see a **secret key** or **service_role key**.
   - **Do not copy it into the app. Do not copy it into `.env.local`. Do not put it in git. Do not send it in chat.**
   - The server functions get this key on their own. You do not touch it.

These two public values are safe in the browser. The database rules and the server functions do the real protection, not the hiding of this key.

### 2.3 Turn on guest sign-in (done once)

Guests join with no account. Supabase must allow this.

1. Open **Authentication → Sign In / Providers**.
2. Find **Anonymous sign-ins**. Turn it **on**. Save.
3. Open **Authentication → URL Configuration**.
4. Set **Site URL** to `http://127.0.0.1:5173`.
5. Add `http://127.0.0.1:5173/**` to **Redirect URLs**.
6. You will change the Site URL again in Step 3, after Vercel gives you a public address.

### 2.4 Put the tables and server functions in place (one command set)

Install the Supabase CLI once:

```bash
npm install -g supabase
```

Then run these commands in the project folder (`D:\DropCircle`):

```bash
supabase login
supabase link --project-ref YOUR_REF
supabase db push
supabase functions deploy room-ops
supabase functions deploy cleanup-expired
supabase functions deploy razorpay-webhook
```

- `supabase login` opens your browser once. Approve it.
- Replace `YOUR_REF` with the letters from your Project URL.
- `db push` creates every table, every safety rule, and the private file storage.
- The three `functions deploy` lines put the server code in place.

If a command fails, read the error line. Then see `docs/TROUBLESHOOTING.md`.

**No command line? Use the dashboard instead:**

1. Open **SQL Editor → New query**.
2. Open the file `supabase/migrations/20260101000000_initial_schema.sql` in this repo.
3. Copy all of it. Paste it in the SQL Editor. Click **Run**.
4. Open **Storage**. Confirm a bucket named `room-files` exists and **Public bucket is off**.
   - The SQL file creates it private. This is only a check.

### 2.5 Put the two keys in the app (local computer)

1. In the project folder, copy `.env.local.example` to a new file named `.env.local`.
   - `.env.local` is already blocked by gitignore. It will not go to GitHub.
2. Open `.env.local`. Fill in only these two lines:

```ini
VITE_SUPABASE_URL=https://YOUR_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

3. Restart the app:

```bash
npm run dev
```

4. Open http://127.0.0.1:5173 and click **Create a Circle**.

The local preview banner is gone when the keys are right. Rooms now live on Supabase.

### 2.6 Test with two devices (5 minutes)

1. On your computer, create a Circle.
2. On a second phone, scan the QR code. Or open the join link in a private (incognito) browser window.
3. Give a display name. Join.
4. Upload a file on the first device. It must appear on the second device.
5. Send a chat message on the second device. It must appear on the first device.
6. Make a poll on the first device. Vote on the second device.

If all six steps work, Supabase is correct. Do not move to Step 3 until this test passes.

### 2.7 Turn on automatic cleanup (done once)

Expired rooms must delete their files. One small job does this.

1. Make a long random secret. Example shape: `a-long-random-string-of-letters-and-numbers`.
2. Save it in your password manager. It is a secret. Treat it like a password.
3. Run this command once, in the project folder:

```bash
supabase secrets set CRON_SECRET=PASTE_YOUR_SECRET_HERE
```

4. Open your Supabase dashboard → **Database → Cron Jobs**.
5. Make a job that runs every 15 minutes.
6. The job sends an HTTP POST request to:
   `https://YOUR_REF.supabase.co/functions/v1/cleanup-expired`
7. Add this HTTP header to the job:

```text
x-cron-secret: PASTE_YOUR_SECRET_HERE
```

8. Test it by hand at any time:

```bash
curl -X POST https://YOUR_REF.supabase.co/functions/v1/cleanup-expired -H "x-cron-secret: PASTE_YOUR_SECRET_HERE"
```

A correct result is a success reply. A wrong secret gets a blocked reply. This is the intended behaviour.

---

## 3. Vercel — publish the website (after Step 2 works)

1. Open https://vercel.com. Sign up with GitHub.
2. Click **Add New → Project**. Import `vjn6805/DropCircle`.
3. Vercel finds the Vite settings on its own. Leave the build command and output folder as detected.
4. Open **Environment Variables**. Add these two rows. Set them for **Production** (and Preview, if you want preview links to use the same backend):

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase Project URL from Step 2.2 |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Your publishable key from Step 2.2 |

5. Click **Deploy**. Vercel gives you an address like `dropcircle.vercel.app`.
6. Go back to Supabase → **Authentication → URL Configuration**.
   - Set **Site URL** to `https://YOUR_DOMAIN.vercel.app`.
   - Add `https://YOUR_DOMAIN.vercel.app/**` to **Redirect URLs**.
   - Keep the `http://127.0.0.1:5173/**` line. Local testing still needs it.
7. Open your Vercel address on your phone. Repeat the six-step test from Step 2.6.

Do not put any secret key in Vercel. No service-role key. No Razorpay secret. No `CRON_SECRET`.

A custom domain is optional. Vercel → your project → **Settings → Domains** → add your domain. Then update the Supabase Site URL one more time.

---

## 4. Razorpay — sell paid plans (optional, do last)

Skip this step for the first launch. The app gives everyone the Free plan until this step is done. No fake payment success ever shows.

1. Open https://razorpay.com. Create a merchant account. Finish the KYC steps.
2. Switch the dashboard to **Live mode** when you are ready to take real money.
3. Open **Settings → API Keys**. Make a key pair.
   - You get a public `KEY_ID` (starts with `rzp_live_`) and a secret.
4. Open **Settings → Webhooks**. Add a webhook.
   - URL: `https://YOUR_REF.supabase.co/functions/v1/razorpay-webhook`
   - Secret: make up a long random string. Save it in your password manager.
   - Events: subscription and payment events.
5. Set the server secrets. Run these commands in the project folder:

```bash
supabase secrets set RAZORPAY_KEY_ID=rzp_live_YOUR_ID
supabase secrets set RAZORPAY_KEY_SECRET=YOUR_SECRET
supabase secrets set RAZORPAY_WEBHOOK_SECRET=YOUR_WEBHOOK_SECRET
supabase functions deploy razorpay-webhook
```

6. In the Razorpay dashboard, make the Pro plan (₹149) and the Host plan (₹499). Note the plan IDs for the checkout step.

Until these secrets exist, the payment webhook returns HTTP 503 with “Payments are not configured yet.” This is correct and safe.

---

## 5. Where every value belongs

| Value | Where it goes | In the browser? |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `.env.local` on your computer, and Vercel | Yes. Safe. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env.local` on your computer, and Vercel | Yes. Safe. |
| Supabase secret / service-role key | Nowhere you type it. Supabase gives it to the server functions on its own. | **Never** |
| Database password (Step 2.1) | Your password manager only | **Never** |
| `CRON_SECRET` | Supabase secrets (Step 2.7) and the cron job header | **Never** |
| `RAZORPAY_KEY_ID` | Supabase secrets (Step 4) | No (server only here) |
| `RAZORPAY_KEY_SECRET` | Supabase secrets (Step 4) | **Never** |
| `RAZORPAY_WEBHOOK_SECRET` | Supabase secrets (Step 4) | **Never** |

Hard rules:

- A variable that starts with `VITE_` goes into the public browser bundle. Safe values only.
- A secret never goes in `.env.local`, never in Vercel, never in git, never in chat.
- If a secret leaks, make a new one at once and update the server secret.
- The repo blocks `.env` files in git. The check `npm run security` also fails the build if a secret reaches the frontend code.

---

## 6. Order of work — checklist

1. [ ] Supabase project created (Step 2.1)
2. [ ] Project URL and publishable key copied (Step 2.2)
3. [ ] Anonymous sign-in on (Step 2.3)
4. [ ] `supabase db push` done (Step 2.4)
5. [ ] Three server functions deployed (Step 2.4)
6. [ ] `.env.local` filled with the two public values (Step 2.5)
7. [ ] Two-device test passed (Step 2.6)
8. [ ] Cleanup job scheduled and tested (Step 2.7)
9. [ ] Site live on Vercel with the same two values (Step 3)
10. [ ] Supabase Site URL changed to the Vercel address (Step 3, item 6)
11. [ ] Phone test on the public address passed (Step 3, item 7)
12. [ ] Razorpay later, only when you want paid plans (Step 4)

Deep reference, if you need it: `docs/ENVIRONMENT_SETUP.md`, `docs/SUPABASE_SETUP.md`, `docs/VERCEL_SETUP.md`, `docs/TROUBLESHOOTING.md`.
