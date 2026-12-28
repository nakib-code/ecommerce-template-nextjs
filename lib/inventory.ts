export interface VariantStockLike {
  stock: number;
}

export interface ProductInventoryLike {
  stock: number;
  lowStockThreshold?: number;
  variants?: VariantStockLike[];
}

export interface CouponLike {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usedCount?: number;
  expiresAt?: Date | string | null;
  isActive: boolean;
}

export interface CouponEvaluationResult {
  valid: boolean;
  discountAmount: number;
  finalSubtotal: number;
  reason?: string;
}

export function normalizeCouponCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

/**
 * Returns total available stock across variants if variants exist,
 * otherwise returns the top-level product stock.
 */
export function getEffectiveProductStock(product: ProductInventoryLike): number {
  if (Array.isArray(product.variants) && product.variants.length > 0) {
    return product.variants.reduce(
      (sum, variant) => sum + Math.max(0, Number(variant.stock) || 0),
      0
    );
  }
  return Math.max(0, Number(product.stock) || 0);
}

export function isLowStock(product: ProductInventoryLike): boolean {
  const threshold =
    typeof product.lowStockThreshold === "number" &&
    product.lowStockThreshold >= 0
      ? product.lowStockThreshold
      : 5;
  const effectiveStock = getEffectiveProductStock(product);
  return effectiveStock <= threshold;
}

/**
 * Computes net profit and margin percentage after subtracting product COGS and delivery/return losses.
 */
export function calculateNetProfit(params: {
  revenue: number;
  costOfGoods: number;
  deliveryLoss?: number;
}): {
  netProfit: number;
  marginPercent: number;
} {
  const revenue = Math.max(0, Number(params.revenue) || 0);
  const cogs = Math.max(0, Number(params.costOfGoods) || 0);
  const deliveryLoss = Math.max(0, Number(params.deliveryLoss) || 0);
  const netProfit = Math.round((revenue - cogs - deliveryLoss) * 100) / 100;
  const marginPercent =
    revenue > 0 ? Math.round((netProfit / revenue) * 10000) / 100 : 0;

  return { netProfit, marginPercent };
}

/**
 * Evaluates a coupon against an order subtotal with full expiry, usage, and cap checks.
 */
export function calculateCouponDiscount(
  coupon: CouponLike,
  subtotal: number,
  now: Date = new Date()
): CouponEvaluationResult {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);

  if (!coupon.isActive) {
    return {
      valid: false,
      discountAmount: 0,
      finalSubtotal: safeSubtotal,
      reason: "This coupon is no longer active.",
    };
  }

  if (coupon.expiresAt) {
    const expiry = new Date(coupon.expiresAt);
    if (!Number.isNaN(expiry.getTime()) && expiry.getTime() < now.getTime()) {
      return {
        valid: false,
        discountAmount: 0,
        finalSubtotal: safeSubtotal,
        reason: "This coupon has expired.",
      };
    }
  }

  if (
    typeof coupon.usageLimit === "number" &&
    coupon.usageLimit > 0 &&
    (coupon.usedCount ?? 0) >= coupon.usageLimit
  ) {
    return {
      valid: false,
      discountAmount: 0,
      finalSubtotal: safeSubtotal,
      reason: "This coupon has reached its usage limit.",
    };
  }

  const minOrder = Math.max(0, Number(coupon.minOrderAmount) || 0);
  if (safeSubtotal < minOrder) {
    return {
      valid: false,
      discountAmount: 0,
      finalSubtotal: safeSubtotal,
      reason: `Minimum order amount of ${minOrder} is required for this coupon.`,
    };
  }

  let discount = 0;
  if (coupon.discountType === "percentage") {
    const pct = Math.min(100, Math.max(0, Number(coupon.discountValue) || 0));
    discount = (safeSubtotal * pct) / 100;
    if (
      typeof coupon.maxDiscountAmount === "number" &&
      coupon.maxDiscountAmount > 0
    ) {
      discount = Math.min(discount, coupon.maxDiscountAmount);
    }
  } else {
    discount = Math.max(0, Number(coupon.discountValue) || 0);
  }

  discount = Math.min(safeSubtotal, Math.round(discount * 100) / 100);

  return {
    valid: true,
    discountAmount: discount,
    finalSubtotal: Math.round((safeSubtotal - discount) * 100) / 100,
  };
}
