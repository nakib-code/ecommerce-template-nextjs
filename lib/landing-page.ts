export interface LandingPackageLike {
  label: string;
  quantity: number;
  price: number;
  badge?: string;
  freeDelivery?: boolean;
}

export function normalizeLandingSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Generates default 3-tier Bangladesh e-commerce combo packages from a unit price.
 */
export function buildDefaultLandingPackages(
  unitPrice: number
): LandingPackageLike[] {
  const safePrice = Math.max(0, Math.round(unitPrice));
  return [
    {
      label: "১ পিস — রেগুলার প্যাক",
      quantity: 1,
      price: safePrice,
      freeDelivery: false,
    },
    {
      label: "২ পিস — সেভার কম্বো",
      quantity: 2,
      price: Math.max(0, Math.round(safePrice * 2 * 0.9)),
      badge: "সবচেয়ে জনপ্রিয়",
      freeDelivery: false,
    },
    {
      label: "৩ পিস — সুপার কম্বো",
      quantity: 3,
      price: Math.max(0, Math.round(safePrice * 3 * 0.85)),
      badge: "ফ্রি ডেলিভারি",
      freeDelivery: true,
    },
  ];
}

export function calculateLandingPackageSummary(params: {
  unitPrice: number;
  pkg: LandingPackageLike;
  deliveryCharge: number;
}) {
  const regularTotal = Math.max(0, params.unitPrice * params.pkg.quantity);
  const packageTotal = Math.max(0, params.pkg.price);
  const savings = Math.max(0, regularTotal - packageTotal);
  const effectiveDelivery = params.pkg.freeDelivery
    ? 0
    : Math.max(0, params.deliveryCharge);
  const grandTotal = packageTotal + effectiveDelivery;

  return {
    regularTotal,
    packageTotal,
    savings,
    effectiveDelivery,
    grandTotal,
  };
}
