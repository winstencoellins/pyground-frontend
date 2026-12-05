import { describe, expect, it } from "bun:test";
import { isOpenWhenLandingOnly, isProtected } from "./routes";

describe("isProtected", () => {
  it("matches protected sections and their sub-pages", () => {
    expect(isProtected("/dashboard")).toBe(true);
    expect(isProtected("/billing/result")).toBe(true);
    expect(isProtected("/payment/result")).toBe(true);
    expect(isProtected("/admin/users")).toBe(true);
    expect(isProtected("/marketer/buyers")).toBe(true);
  });
  it("leaves public pages alone, including look-alike paths", () => {
    for (const p of ["", "/", "/sign-in", "/lessons/variables", "/dashboards", "/billingx", "/marketer/sign-in"]) {
      expect(isProtected(p)).toBe(false);
    }
  });
});

describe("isOpenWhenLandingOnly", () => {
  it("keeps the landing page and team sign-in open", () => {
    for (const p of ["", "/", "/sign-in", "/reset-password", "/marketer/sign-in", "/r/ABC123"]) {
      expect(isOpenWhenLandingOnly(p)).toBe(true);
    }
  });
  it("closes sign-up, lessons and the app", () => {
    for (const p of ["/sign-up", "/lessons", "/lessons/variables", "/roadmap", "/partners", "/dashboard"]) {
      expect(isOpenWhenLandingOnly(p)).toBe(false);
    }
  });
});
