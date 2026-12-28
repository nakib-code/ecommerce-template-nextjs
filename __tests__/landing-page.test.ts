import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildDefaultLandingPackages,
  calculateLandingPackageSummary,
  normalizeLandingSlug,
} from "../lib/landing-page";

describe("Landing Page Funnel & Tiered Combo Helpers", () => {
  it("normalizes slugs cleanly for URLs", () => {
    assert.equal(normalizeLandingSlug("  Eid Panjabi 2026!! "), "eid-panjabi-2026");
  });

  it("builds 3-tier combo packages with progressive discounts and free delivery on 3-pack", () => {
    const pkgs = buildDefaultLandingPackages(1000);
    assert.equal(pkgs.length, 3);
    const [p0, p1, p2] = pkgs;
    assert.ok(p0 && p1 && p2);
    assert.equal(p0.price, 1000);
    assert.equal(p1.price, 1800); // 10% off 2000
    assert.equal(p2.price, 2550); // 15% off 3000
    assert.equal(p2.freeDelivery, true);
  });

  it("calculates savings and waives delivery charge when package has freeDelivery", () => {
    const pkgs = buildDefaultLandingPackages(1000);
    const p2 = pkgs[2];
    assert.ok(p2);
    const summary = calculateLandingPackageSummary({
      unitPrice: 1000,
      pkg: p2,
      deliveryCharge: 120,
    });
    assert.equal(summary.regularTotal, 3000);
    assert.equal(summary.savings, 450);
    assert.equal(summary.effectiveDelivery, 0);
    assert.equal(summary.grandTotal, 2550);
  });
});
