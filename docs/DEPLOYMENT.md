# Deployment

## Frontend (Vercel)

1. Import the GitHub repo at https://vercel.com/new (framework: Vite, output `dist`).
2. Add Production env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Deploy. `vercel.json` rewrites all paths to `index.html`, so deep links (`/join/CODE`, `/c/CODE`) work, and sets security headers.

## Backend (Supabase)

```bash
supabase link --project-ref YOUR_REF
supabase db push
supabase functions deploy room-ops cleanup-expired razorpay-webhook
```

Then: enable anonymous sign-ins, set Site URL + redirect URLs to your domain, and schedule `cleanup-expired` (see `docs/ENVIRONMENT_SETUP.md` Steps 1a–5).

## Payments (optional)

Set Razorpay secrets in Supabase and redeploy the webhook: `docs/RAZORPAY_SETUP.md`.

## Smoke test after deploy

1. Open the production URL `/` — landing page loads, theme toggle works.
2. **Create a Circle** → QR shows, link contains `?token=`.
3. Open the link in a private/incognito window (or second device) → pick a name → join.
4. Upload a small file in one window; confirm it appears in the other without refresh.
5. Post a chat message; confirm realtime delivery.
6. Create a poll and vote from the second window.
7. (Optional) Let a short room expire or close it as host → uploads/messages block.

## Rollback

- Frontend: Vercel dashboard → previous deployment → Promote.
- Database: migrations are additive; never edit a pushed migration — add a new one.
- Functions: redeploy the previous version from git.

## Monitoring basics

- Supabase Dashboard → Logs (Postgres, Auth, Edge Functions).
- Watch `rooms.cleanup_error` for stuck cleanups.
- GitHub Actions (`ci.yml`) must be green before promoting a release build.
