import { describe, expect, it } from "vitest";
import { entitlementsFor, effectivePlan, expiryOptions, formatBytes, formatRemaining, PLANS } from "./entitlements";
import { checkUploadFile, displayNameSchema, linkItemSchema, messageSchema, pollSchema, safeExternalUrl } from "./validation";

describe("entitlements", () => {
  it("free plan matches the product spec", () => {
    const free = PLANS.free;
    expect(free.maxParticipants).toBe(5);
    expect(free.maxStorageBytes).toBe(250 * 1024 * 1024);
    expect(free.maxFileBytes).toBe(25 * 1024 * 1024);
    expect(free.maxExpiryMs).toBe(2 * 60 * 60 * 1000);
  });

  it("pro and host plans match the spec", () => {
    expect(PLANS.pro.maxParticipants).toBe(25);
    expect(PLANS.pro.passwordProtection).toBe(true);
    expect(PLANS.host.maxParticipants).toBe(100);
    expect(PLANS.host.maxExpiryMs).toBe(7 * 24 * 60 * 60 * 1000);
  });

  it("unknown plans fall back to free", () => {
    expect(entitlementsFor("nonsense" as never).plan).toBe("free");
    expect(entitlementsFor(null).plan).toBe("free");
  });

  it("effectivePlan only grants paid plans while active or trialing", () => {
    expect(effectivePlan("pro", "active")).toBe("pro");
    expect(effectivePlan("host", "trialing")).toBe("host");
    expect(effectivePlan("pro", "past_due")).toBe("free");
    expect(effectivePlan("pro", "expired")).toBe("free");
    expect(effectivePlan("pro", "free")).toBe("free");
  });

  it("expiry options never exceed the plan limit", () => {
    for (const plan of ["free", "pro", "host"] as const) {
      const options = expiryOptions(plan);
      expect(options.every((o) => o.ms <= PLANS[plan].maxExpiryMs)).toBe(true);
    }
    expect(expiryOptions("free").some((o) => o.ms === 7 * 24 * 3600000)).toBe(false);
  });
});

describe("format helpers", () => {
  it("formats bytes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toContain("KB");
    expect(formatBytes(2 * 1024 * 1024)).toContain("MB");
  });

  it("formats remaining time", () => {
    expect(formatRemaining(0)).toBe("Expired");
    expect(formatRemaining(90_000)).toContain("1m");
    expect(formatRemaining(2 * 3600000)).toContain("2h");
  });
});

describe("validation", () => {
  it("rejects empty and oversized display names", () => {
    expect(displayNameSchema.safeParse("").success).toBe(false);
    expect(displayNameSchema.safeParse("x".repeat(41)).success).toBe(false);
    expect(displayNameSchema.safeParse("Priya").success).toBe(true);
  });

  it("rejects empty and oversized messages", () => {
    expect(messageSchema.safeParse("   ").success).toBe(false);
    expect(messageSchema.safeParse("x".repeat(2001)).success).toBe(false);
    expect(messageSchema.safeParse("hello").success).toBe(true);
  });

  it("validates links and blocks unsafe schemes", () => {
    expect(linkItemSchema.safeParse({ title: "Docs", url: "https://example.com" }).success).toBe(true);
    expect(safeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(safeExternalUrl("example.com/path")).toContain("https://");
  });

  it("requires at least two poll options", () => {
    expect(pollSchema.safeParse({ question: "?", options: ["only"] }).success).toBe(false);
    expect(pollSchema.safeParse({ question: "?", options: ["a", "b"] }).success).toBe(true);
  });

  it("blocks executable uploads and oversized files", () => {
    const exe = new File(["x"], "app.exe", { type: "application/octet-stream" });
    expect(checkUploadFile(exe, 1024)).toMatch(/cannot be shared/);
    const big = new File([new Uint8Array(2048)], "big.pdf", { type: "application/pdf" });
    expect(checkUploadFile(big, 1024)).toMatch(/larger than/);
    const ok = new File(["hi"], "notes.txt", { type: "text/plain" });
    expect(checkUploadFile(ok, 1024)).toBeNull();
  });
});
