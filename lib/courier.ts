export type CourierProvider = "steadfast" | "pathao" | "redx" | "custom";

export interface CourierDispatchPayload {
  invoice: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  codAmount: number;
  note?: string;
  cityId?: number;
  zoneId?: number;
  itemWeight?: number;
}

export interface CourierCredentials {
  steadfastApiKey?: string;
  steadfastSecretKey?: string;
  pathaoAccessToken?: string;
  pathaoStoreId?: string;
  pathaoBaseUrl?: string;
  redxApiToken?: string;
  redxBaseUrl?: string;
  customCourierName?: string;
}

export interface CourierDispatchResult {
  provider: CourierProvider;
  consignmentId: string;
  trackingCode: string;
  status: string;
  raw?: unknown;
}

/**
 * Maps courier delivery statuses (Steadfast / Pathao) to Nakibo order statuses.
 */
export function mapCourierStatusToOrderStatus(
  courierStatus: string
): "Pending" | "Processing" | "Delivered" | "Cancelled" | null {
  const normalized = courierStatus.trim().toLowerCase();

  if (
    normalized === "delivered" ||
    normalized === "partial_delivered" ||
    normalized === "delivered_approval_pending"
  ) {
    return "Delivered";
  }

  if (
    normalized === "cancelled" ||
    normalized === "cancelled_approval_pending" ||
    normalized === "returned" ||
    normalized === "return"
  ) {
    return "Cancelled";
  }

  if (
    normalized === "in_review" ||
    normalized === "pending" ||
    normalized === "picked" ||
    normalized === "in_transit" ||
    normalized === "hold"
  ) {
    return "Processing";
  }

  return null;
}

export function buildSteadfastRequestBody(payload: CourierDispatchPayload) {
  return {
    invoice: payload.invoice,
    recipient_name: payload.recipientName.trim() || "Customer",
    recipient_phone: payload.recipientPhone.trim(),
    recipient_address: payload.recipientAddress.trim(),
    cod_amount: Math.max(0, Math.round(payload.codAmount)),
    note: payload.note?.trim() || "",
  };
}

async function dispatchToSteadfast(
  payload: CourierDispatchPayload,
  creds?: CourierCredentials
): Promise<CourierDispatchResult> {
  const apiKey = (creds?.steadfastApiKey || process.env.STEADFAST_API_KEY || "").trim();
  const secretKey = (creds?.steadfastSecretKey || process.env.STEADFAST_SECRET_KEY || "").trim();

  if (!apiKey || !secretKey) {
    throw new Error(
      "Steadfast API credentials are not configured. Add them in Admin Settings → Courier Integration."
    );
  }

  const response = await fetch(
    "https://portal.packzy.com/api/v1/create_order",
    {
      method: "POST",
      headers: {
        "Api-Key": apiKey,
        "Secret-Key": secretKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(buildSteadfastRequestBody(payload)),
    }
  );

  const data = (await response.json().catch(() => ({}))) as {
    status?: number;
    message?: string;
    consignment?: {
      consignment_id?: number | string;
      tracking_code?: string;
      status?: string;
    };
  };

  if (!response.ok || !data?.consignment) {
    throw new Error(
      data?.message || `Steadfast dispatch failed (${response.status})`
    );
  }

  return {
    provider: "steadfast",
    consignmentId: String(data.consignment.consignment_id ?? ""),
    trackingCode: String(data.consignment.tracking_code ?? ""),
    status: String(data.consignment.status ?? "in_review"),
    raw: data,
  };
}

async function dispatchToPathao(
  payload: CourierDispatchPayload,
  creds?: CourierCredentials
): Promise<CourierDispatchResult> {
  const baseUrl = (
    creds?.pathaoBaseUrl?.trim() ||
    process.env.PATHAO_BASE_URL?.trim() ||
    "https://api-hermes.pathao.com"
  ).replace(/\/+$/, "");
  const accessToken = (
    creds?.pathaoAccessToken ||
    process.env.PATHAO_ACCESS_TOKEN ||
    ""
  ).trim();
  const storeId = Number(creds?.pathaoStoreId || process.env.PATHAO_STORE_ID);

  if (!accessToken || !Number.isFinite(storeId) || storeId <= 0) {
    throw new Error(
      "Pathao API credentials are not configured. Add them in Admin Settings → Courier Integration."
    );
  }

  const response = await fetch(`${baseUrl}/aladdin/api/v1/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      store_id: storeId,
      merchant_order_id: payload.invoice,
      recipient_name: payload.recipientName.trim() || "Customer",
      recipient_phone: payload.recipientPhone.trim(),
      recipient_address: payload.recipientAddress.trim(),
      recipient_city: payload.cityId || 1,
      recipient_zone: payload.zoneId || 1,
      delivery_type: 48, // Normal Delivery
      item_type: 2, // Parcel
      item_quantity: 1,
      item_weight: payload.itemWeight || 0.5,
      amount_to_collect: Math.max(0, Math.round(payload.codAmount)),
      special_instruction: payload.note?.trim() || "",
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    message?: string;
    data?: {
      consignment_id?: string;
      order_status?: string;
    };
  };

  if (!response.ok || !data?.data?.consignment_id) {
    throw new Error(
      data?.message || `Pathao dispatch failed (${response.status})`
    );
  }

  return {
    provider: "pathao",
    consignmentId: String(data.data.consignment_id),
    trackingCode: String(data.data.consignment_id),
    status: String(data.data.order_status ?? "Pending"),
    raw: data,
  };
}

async function dispatchToRedX(
  payload: CourierDispatchPayload,
  creds?: CourierCredentials
): Promise<CourierDispatchResult> {
  const baseUrl = (
    creds?.redxBaseUrl?.trim() ||
    process.env.REDX_BASE_URL?.trim() ||
    "https://openapi.redx.com.bd/v1.0.0-beta"
  ).replace(/\/+$/, "");
  const token = (creds?.redxApiToken || process.env.REDX_API_TOKEN || "").trim();

  if (!token) {
    throw new Error(
      "RedX API token is not configured. Add it in Admin Settings → Courier Integration."
    );
  }

  const response = await fetch(`${baseUrl}/parcel`, {
    method: "POST",
    headers: {
      "API-ACCESS-TOKEN": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      customer_name: payload.recipientName.trim() || "Customer",
      customer_phone: payload.recipientPhone.trim(),
      delivery_area: "Dhaka",
      delivery_area_id: payload.zoneId || 1,
      customer_address: payload.recipientAddress.trim(),
      merchant_invoice_id: payload.invoice,
      cash_collection_amount: Math.max(0, Math.round(payload.codAmount)),
      parcel_weight: Math.round((payload.itemWeight || 0.5) * 1000),
      instruction: payload.note?.trim() || "",
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    tracking_id?: string;
    message?: string;
  };

  if (!response.ok || !data?.tracking_id) {
    throw new Error(data?.message || `RedX dispatch failed (${response.status})`);
  }

  return {
    provider: "redx",
    consignmentId: String(data.tracking_id),
    trackingCode: String(data.tracking_id),
    status: "pickup-pending",
    raw: data,
  };
}

export async function dispatchParcelToCourier(
  provider: CourierProvider,
  payload: CourierDispatchPayload,
  creds?: CourierCredentials
): Promise<CourierDispatchResult> {
  if (provider === "pathao") {
    return dispatchToPathao(payload, creds);
  }
  if (provider === "redx") {
    return dispatchToRedX(payload, creds);
  }
  if (provider === "custom") {
    const code = `CUSTOM-${payload.invoice.slice(-6).toUpperCase()}`;
    return {
      provider: "custom",
      consignmentId: code,
      trackingCode: code,
      status: "dispatched",
      raw: { courierName: creds?.customCourierName || "Custom Courier" },
    };
  }
  return dispatchToSteadfast(payload, creds);
}
