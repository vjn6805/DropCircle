# Vercel setup

Vercel hosts only the frontend. The database, auth, storage and functions live on Supabase.

## Steps

1. Go to **https://vercel.com** and sign up (GitHub login is easiest).
2. **Add New → Project** → import `vjn6805/DropCircle`.
3. Framework preset **Vite** (auto-detected). Leave build command (`npm run build`) and output (`dist`) as detected.
4. Environment Variables → add for **Production** (and Preview if you want preview deploys to reach the same backend):
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = your publishable key
5. Deploy. This repo's `vercel.json` handles SPA rewrites (all routes → `index.html`) and security headers, so no dashboard config is needed for routing.
6. Copy your `*.vercel.app` (or custom) domain into Supabase → **Authentication → URL Configuration** as Site URL + redirect URL `https://YOUR_DOMAIN/**`.

## Custom domain (optional)

Vercel → your project → **Settings → Domains** → add yours and follow the DNS prompts. Then update the Supabase Site URL again and redeploy (QR links use `window.location.origin`, so they pick the new domain automatically).

## Preview deployments

Each PR gets a preview URL. Preview builds use the env vars you set for the Preview environment. Point previews at a separate Supabase project if you want fully isolated test data; otherwise they share production data — be careful with cleanup jobs.

## What NOT to put in Vercel

No `SUPABASE_SECRET_KEY`, no Razorpay secrets. Those belong in Supabase Edge Function secrets only. `VITE_` variables are baked into the public bundle by design.
