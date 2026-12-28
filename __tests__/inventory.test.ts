import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  calculateCouponDiscount,
  calculateNetProfit,
  getEffectiveProductStock,
  isLowStock,
  normalizeCouponCode,
} from "../lib/inventory";

describe("Inventory & Variant Stock Helpers", () => {
  it("sums variant stocks when variants are present", () => {
    const stock = getEffectiveProductStock({
      stock: 5,
      variants: [{ stock: 4 }, { stock: 6 }, { stock: 2 }],
    });
    assert.equal(stock, 12);
  });

  it("falls back to top-level stock when no variants exist", () => {
    assert.equal(getEffectiveProductStock({ stock: 9, variants: [] }), 9);
  });

  it("detects low stock using custom or default threshold", () => {
    assert.equal(isLowStock({ stock: 5 }), true);
    assert.equal(isLowStock({ stock: 6 }), false);
    assert.equal(isLowStock({ stock: 8, lowStockThreshold: 10 }), true);
  });
});

describe("Net Profit Calculation", () => {
  it("computes net profit and margin percentage after COGS and delivery loss", () => {
    const result = calculateNetProfit({
      revenue: 2000,
      costOfGoods: 1200,
      deliveryLoss: 100,
    });
    assert.equal(result.netProfit, 700);
    assert.equal(result.marginPercent, 35);
  });
});

describe("Coupon Discount Engine", () => {
  it("normalizes coupon codes", () => {
    assert.equal(normalizeCouponCode("  eid 2026 "), "EID2026");
  });

  it("applies percentage discount with maxDiscountAmount cap", () => {
    const result = calculateCouponDiscount(
      {
        code: "EID20",
        discountType: "percentage",
        discountValue: 20,
        minOrderAmount: 1000,
        maxDiscountAmount: 300,
        isActive: true,
      },
      2500
    );
    assert.equal(result.valid, true);
    assert.equal(result.discountAmount, 300);
    assert.equal(result.finalSubtotal, 2200);
  });

  it("rejects expired or over-limit coupons", () => {
    const expired = calculateCouponDiscount(
      {
        code: "OLD",
        discountType: "fixed",
        discountValue: 100,
        expiresAt: new Date("2020-01-01"),
        isActive: true,
      },
      1000,
      new Date("2026-01-01")
    );
    assert.equal(expired.valid, false);

    const overLimit = calculateCouponDiscount(
      {
        code: "MAXED",
        discountType: "fixed",
        discountValue: 100,
        usageLimit: 10,
        usedCount: 10,
        isActive: true,
      },
      1000
    );
    assert.equal(overLimit.valid, false);
  });
});
