# Razorpay setup (optional — payments)

DropCircle's entitlement system works fully without payments: everyone is Free until a Razorpay-verified subscription says otherwise. Nothing is faked. This guide turns on real ₹149 / ₹499 plans when you are ready.

**Dashboard:** https://dashboard.razorpay.com · **Docs:** https://razorpay.com/docs/webhooks/ · Subscriptions: https://razorpay.com/docs/subscriptions/

## Steps

1. **Create a Razorpay account** at https://razorpay.com and complete business KYC. Until KYC finishes you are in **Test mode** — fine for wiring, useless for real charges.
2. **Settings → API Keys → Generate key pair.** Note `Key ID` (`rzp_live_…` or `rzp_test_…`).
3. **Products → Subscription Plans** (in the dashboard): create
   - Circle Pro — ₹149/month
   - Circle Host — ₹499/month
   Note each Plan ID. (DropCircle pricing lives in `src/lib/entitlements.ts`: `PLAN_PRICES_INR`.)
4. **Settings → Webhooks → Add webhook:**
   - URL: `https://YOUR_REF.supabase.co/functions/v1/razorpay-webhook`
   - Secret: invent a long random string (save it).
   - Events: `subscription.activated`, `subscription.charged`, `subscription.cancelled`, `subscription.completed`, `payment.failed`, `payment.authorized`.
5. **Store the secrets on the server only:**

```bash
supabase secrets set RAZORPAY_KEY_ID=rzp_live_YOUR_ID
supabase secrets set RAZORPAY_KEY_SECRET=YOUR_SECRET
supabase secrets set RAZORPAY_WEBHOOK_SECRET=YOUR_WEBHOOK_SECRET
supabase functions deploy razorpay-webhook
```

6. **Wire checkout** (the remaining product step when merchant onboarding is done): create the Razorpay Subscription with `notes: { plan: "pro" }` (or `"host"`) and the user's id, open Razorpay Checkout with the public `KEY_ID`, and let the webhook set `subscriptions.plan/status`. The webhook already maps Razorpay statuses (`active`, `authenticated`→trialing, `halted`→past_due, `cancelled`, `completed`/`expired`) onto our states and verifies the HMAC signature with a timing-safe compare.

## Behaviour before this is done

- `razorpay-webhook` returns **503 “Payments are not configured yet.”**
- Pricing page says checkout is not connected and keeps users on **Create a free Circle**.
- No entitlement can be granted from the browser, ever.

## Test mode checklist

1. Use `rzp_test_…` keys + test webhook secret.
2. Trigger a test subscription event from the Razorpay dashboard (“Send test webhook”).
3. Confirm `subscriptions` row flips to `active` and the account page shows the paid plan.
4. Switch to live keys only after KYC; rotate secrets if any leak.
