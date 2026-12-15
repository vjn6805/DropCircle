import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const failures = [];

// 1. No secret should ever appear in frontend code or env files in the repo.
const SECRET_PATTERNS = [
  /SUPABASE_SECRET_KEY\s*=\s*\S+/,
  /service_role/i,
  /sb_secret_[A-Za-z0-9]/,
  /RAZORPAY_KEY_SECRET\s*=\s*\S+/,
  /RAZORPAY_WEBHOOK_SECRET\s*=\s*\S+/,
  /VITE_.*SECRET/,
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!["node_modules", "dist", ".git"].includes(name)) walk(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

for (const file of walk("src")) {
  const text = readFileSync(file, "utf8");
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(text)) failures.push(`${file} matches secret pattern ${pattern}`);
  }
}

// 2. The migration must enable RLS on every public table.
const migration = readFileSync("supabase/migrations/20260101000000_initial_schema.sql", "utf8");
for (const table of [
  "profiles", "subscriptions", "rooms", "room_invites", "room_participants",
  "room_items", "room_messages", "polls", "poll_options", "poll_votes", "usage_records",
]) {
  if (!migration.includes(`alter table public.${table} enable row level security`)) {
    failures.push(`RLS is not enabled on public.${table}`);
  }
}

// 3. The storage bucket must be private.
if (!migration.includes("('room-files', 'room-files', false)")) {
  failures.push("room-files bucket is not private in the migration");
}

// 4. Room codes alone must never authorize: membership policies reference participants.
if (!migration.includes("is_room_member")) {
  failures.push("Membership helper is missing from the migration");
}

// 5. No committed env files with real values.
for (const name of [".env", ".env.local", ".env.production"]) {
  try {
    const text = readFileSync(name, "utf8");
    if (/=\s*\S{8,}/.test(text) && !text.includes("YOUR_")) {
      failures.push(`${name} looks like a populated secret file`);
    }
  } catch { /* absent is good */ }
}

if (failures.length) {
  console.error("Security check FAILED:");
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}
console.log("Security check passed: no secrets in frontend, RLS enabled everywhere, storage is private.");
