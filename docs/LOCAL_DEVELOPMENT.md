# Local development

## Requirements

- Node.js 20+ and npm.
- (Optional) Supabase CLI for migrations/function deploys: `npm i -g supabase`.

## Run in preview mode (no keys)

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

With no `.env.local`, the app runs in clearly-labelled **local preview**: rooms, messages, polls and files (as data URLs) live in `localStorage` in this browser only. Perfect for UI work; second devices cannot join.

## Run against Supabase

1. Create the project and apply migrations — full walkthrough in `docs/ENVIRONMENT_SETUP.md`.
2. Copy `.env.local.example` → `.env.local`, fill `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. `npm run dev` again. Two browsers/devices can now join the same Circle.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on 127.0.0.1:5173 |
| `npm run build` | Typecheck + production build to `dist/` |
| `npm test` | Vitest unit tests (plans, validation) |
| `npm run security` | Secret scan + RLS/private-bucket assertions |
| `npm run typecheck` | `tsc --noEmit` (strict) |

## Project map

See `docs/ARCHITECTURE.md`. Short version: landing components in `src/components`, app screens in `src/features/rooms`, data services in `src/services`, entitlements/validation in `src/lib`, backend in `supabase/`.

## Testing notes

Unit tests cover entitlements and input validation. RLS and Edge Function behaviour are enforced in SQL/TS and should be smoke-tested against a real Supabase project (create → join in incognito → upload → expiry) per `docs/DEPLOYMENT.md`.
