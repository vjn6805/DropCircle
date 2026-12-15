export type PlanId = "free" | "pro" | "host";

export interface Entitlements {
  plan: PlanId;
  maxParticipants: number;
  maxStorageBytes: number;
  maxFileBytes: number;
  maxExpiryMs: number;
  passwordProtection: boolean;
  zipExport: boolean;
  customAppearance: boolean;
  multipleRooms: boolean;
  branding: boolean;
  moderation: boolean;
  insights: boolean;
}

const MB = 1024 * 1024;
const GB = 1024 * MB;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** The single source of truth for plan limits. Change limits here, not in components. */
export const PLANS: Record<PlanId, Entitlements> = {
  free: {
    plan: "free",
    maxParticipants: 5,
    maxStorageBytes: 250 * MB,
    maxFileBytes: 25 * MB,
    maxExpiryMs: 2 * HOUR,
    passwordProtection: false,
    zipExport: false,
    customAppearance: false,
    multipleRooms: false,
    branding: false,
    moderation: false,
    insights: false,
  },
  pro: {
    plan: "pro",
    maxParticipants: 25,
    maxStorageBytes: 5 * GB,
    maxFileBytes: 100 * MB,
    maxExpiryMs: 24 * HOUR,
    passwordProtection: true,
    zipExport: true,
    customAppearance: true,
    multipleRooms: false,
    branding: false,
    moderation: false,
    insights: false,
  },
  host: {
    plan: "host",
    maxParticipants: 100,
    maxStorageBytes: 20 * GB,
    maxFileBytes: 250 * MB,
    maxExpiryMs: 7 * DAY,
    passwordProtection: true,
    zipExport: true,
    customAppearance: true,
    multipleRooms: true,
    branding: true,
    moderation: true,
    insights: true,
  },
};

export const PLAN_PRICES_INR: Record<PlanId, number> = { free: 0, pro: 149, host: 499 };

export function entitlementsFor(plan: PlanId | string | null | undefined): Entitlements {
  return PLANS[(plan as PlanId) in PLANS ? (plan as PlanId) : "free"];
}

export type SubscriptionStatus =
  | "free"
  | "trialing"
  | "active"
  | "past_due"
  | "cancelled"
  | "expired";

/** Paid entitlements only apply while the subscription is actually in a paid state. */
export function effectivePlan(
  storedPlan: PlanId | string | null | undefined,
  status: SubscriptionStatus | string | null | undefined,
): PlanId {
  if (status === "active" || status === "trialing") {
    return (storedPlan as PlanId) in PLANS ? (storedPlan as PlanId) : "free";
  }
  return "free";
}

export function expiryOptions(plan: PlanId): { label: string; ms: number }[] {
  const all = [
    { label: "1 hour", ms: HOUR },
    { label: "2 hours", ms: 2 * HOUR },
    { label: "6 hours", ms: 6 * HOUR },
    { label: "12 hours", ms: 12 * HOUR },
    { label: "1 day", ms: DAY },
    { label: "3 days", ms: 3 * DAY },
    { label: "7 days", ms: 7 * DAY },
  ];
  return all.filter((o) => o.ms <= PLANS[plan].maxExpiryMs);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v >= 10 ? v.toFixed(0) : v.toFixed(1)} ${units[i]}`;
}

export function formatRemaining(ms: number): string {
  if (ms <= 0) return "Expired";
  const totalSeconds = Math.floor(ms / 1000);
  const d = Math.floor(totalSeconds / 86400);
  const h = Math.floor((totalSeconds % 86400) / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (d > 0) return `${d}d ${h}h ${m}m left`;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m left`;
  return `${m}m ${String(s).padStart(2, "0")}s left`;
}
