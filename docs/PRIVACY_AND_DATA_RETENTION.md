# Privacy and data retention

## What we store

- Room metadata: name, description, code, expiry, plan snapshot, limits.
- People: display names and roles. Hosts who register provide an email address.
- Content you choose to share: files (private storage), links, notes, messages, poll questions/options/votes.
- Subscription state: plan, status, provider identifiers. Raw card details never touch our database (Razorpay handles payment data).

## What we do not store

- Contact lists or address books (never requested).
- Advertising profiles or cross-site tracking identifiers.
- Raw invitation secrets — only SHA-256 hashes. Raw room passwords — only salted hashes.
- Deleted content: expiry cleanup removes storage objects and rows; there is no recycle bin or archive.

## Retention by data type

| Data | Retention |
| --- | --- |
| Room content (files, messages, notes, links, polls, participants, invites) | Deleted when the room expires (cleanup job) or the host closes it early |
| Host profile + subscription | While the account exists; deleting the auth user cascades profile/subscription |
| Usage ledger rows | Die with their room (cascade) |
| Verification / operational logs | Provider-managed (Supabase), short-lived |

## Provider-level honesty

Supabase infrastructure may retain short operational logs and encrypted backups under its own policies. Those backups exist for disaster recovery of the platform, are not a browsable archive of your rooms, and expired-room content is not restored to users from them. If you need a contractual retention schedule, review Supabase's DPA/subprocessors before launch.

## Your controls

- **Guests:** join with any display name; leave anytime; ask the host to remove your items (hosts can delete any item).
- **Hosts:** close a room early to delete now; revoke invitations; remove participants; delete your account to cascade your profile and subscription.

## Security posture summary

RLS-gated tables and storage, hashed secrets, signed download URLs, server-side expiry, no secret keys in the frontend. Detail: `docs/SECURITY.md`.

Full policy text shown to users: `/legal/privacy` on the site.
