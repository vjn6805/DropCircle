# GitHub releases

Repository: https://github.com/vjn6805/DropCircle

## CI gate

Every push and PR runs `.github/workflows/ci.yml`: install → typecheck → unit tests → security scan → production build. A release is cut only from a green `main`.

## Creating a release

1. Confirm CI is green on `main` and the version in `package.json` matches what you intend to ship (semantic versioning).
2. Go to **Releases → Draft a new release**.
3. Tag `vMAJOR.MINOR.PATCH` (e.g. `v1.0.0`), title e.g. `DropCircle v1.0.0 — first working release`.
4. Body template:

```
## What's included
- Working Circles: create, QR/link join, files/notes/links/chat/polls, live presence
- Server-enforced expiry + automatic cleanup job
- Plan entitlements (Free live; Razorpay checkout requires merchant secrets — see docs/RAZORPAY_SETUP.md)

## Setup
Follow docs/ENVIRONMENT_SETUP.md (Supabase → Vercel). No secrets are committed.

## Known limitations
- Payments inert until Razorpay credentials are configured
- See docs/SECURITY.md for honest limitations (room passwords, rate limiting)

## Deployment
Frontend on Vercel, backend on Supabase. Smoke-test steps in docs/DEPLOYMENT.md.
```

5. **Publish release.** Optionally attach the built `dist` zip if you want a downloadable artifact.

## Versioning rules

- **MAJOR** — breaking schema/UX change.
- **MINOR** — new features (backward compatible).
- **PATCH** — fixes, docs, small polish.

Never tag a release from a red CI run, and never claim production deployment that has not been smoke-tested.
