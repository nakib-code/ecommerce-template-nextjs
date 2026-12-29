import Order from "@/models/Order";
import StoreSettings from "@/models/StoreSettings";
import { normalizePhoneNumber } from "@/lib/order-validation";

export type FraudRiskLevel = "new" | "safe" | "medium" | "high";

export interface FraudCheckResult {
  phone: string;
  total: number;
  delivered: number;
  cancelled: number;
  pending: number;
  successRate: number | null;
  riskLevel: FraudRiskLevel;
  source: "store" | "bdcourier+store";
}

function computeRiskLevel(
  total: number,
  delivered: number,
  cancelled: number
): { successRate: number | null; riskLevel: FraudRiskLevel } {
  const decided = delivered + cancelled;
  if (total === 0 || decided === 0) {
    return { successRate: null, riskLevel: "new" };
  }
  const rate = Math.round((delivered / decided) * 100);
  if (rate >= 80) return { successRate: rate, riskLevel: "safe" };
  if (rate >= 50) return { successRate: rate, riskLevel: "medium" };
  return { successRate: rate, riskLevel: "high" };
}

export async function checkPhoneFraudRisk(
  rawPhone: string
): Promise<FraudCheckResult> {
  const normalized = normalizePhoneNumber(rawPhone);

  // 1. Check local store order history (always 100% free & instant)
  const localOrders = await Order.find(
    {
      $or: [
        { "shippingAddress.phone": rawPhone.trim() },
        ...(normalized ? [{ "shippingAddress.phone": normalized }] : []),
      ],
    },
    { status: 1 }
  ).lean();

  let total = localOrders.length;
  let delivered = 0;
  let cancelled = 0;
  let pending = 0;

  for (const order of localOrders) {
    const st = String(order.status || "").toLowerCase();
    if (st === "delivered") delivered += 1;
    else if (st === "cancelled") cancelled += 1;
    else pending += 1;
  }

  let source: "store" | "bdcourier+store" = "store";

  // 2. Optional BD Courier aggregated courier fraud API (if admin configured API key)
  try {
    const settingsDoc = await StoreSettings.collection.findOne(
      { key: "store" },
      { projection: { bdCourierApiKey: 1 } }
    );
    const apiKey =
      typeof settingsDoc?.bdCourierApiKey === "string"
        ? settingsDoc.bdCourierApiKey.trim()
        : "";

    if (apiKey && normalized) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch("https://bdcourier.com/api/courier-check", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({ phone: normalized }),
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            courierData?: {
              summary?: {
                total_parcel?: number;
                success_parcel?: number;
                cancelled_parcel?: number;
              };
            };
          };
          const summary = data?.courierData?.summary;
          if (summary && typeof summary.total_parcel === "number") {
            total += summary.total_parcel;
            delivered += Number(summary.success_parcel || 0);
            cancelled += Number(summary.cancelled_parcel || 0);
            source = "bdcourier+store";
          }
        }
      } finally {
        clearTimeout(timeout);
      }
    }
  } catch {
    // Fallback gracefully to local store history
  }

  const { successRate, riskLevel } = computeRiskLevel(
    total,
    delivered,
    cancelled
  );

  return {
    phone: normalized || rawPhone.trim(),
    total,
    delivered,
    cancelled,
    pending,
    successRate,
    riskLevel,
    source,
  };
}
