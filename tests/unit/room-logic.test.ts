import { describe, expect, it } from "vitest";
import { PLAN_PRICES_INR, PLANS } from "../../src/lib/entitlements";

describe("room logic (plan enforcement)", () => {
  it("free rooms cap participants at 5 including the host", () => {
    const free = PLANS.free;
    expect(free.maxParticipants).toBeLessThanOrEqual(5);
  });

  it("prices are configured centrally", () => {
    expect(PLAN_PRICES_INR.free).toBe(0);
    expect(PLAN_PRICES_INR.pro).toBe(149);
    expect(PLAN_PRICES_INR.host).toBe(499);
  });

  it("paid plans increase every limit over free", () => {
    expect(PLANS.pro.maxStorageBytes).toBeGreaterThan(PLANS.free.maxStorageBytes);
    expect(PLANS.host.maxStorageBytes).toBeGreaterThan(PLANS.pro.maxStorageBytes);
    expect(PLANS.host.maxFileBytes).toBeGreaterThan(PLANS.pro.maxFileBytes);
  });
});
