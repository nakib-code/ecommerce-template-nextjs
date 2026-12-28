import { NextRequest, NextResponse } from "next/server";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import { isValidPhoneNumber, normalizePhoneNumber } from "@/lib/order-validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import AbandonedCheckout from "@/models/AbandonedCheckout";

/**
 * Staff-only: List incomplete/abandoned checkouts for follow-up calls.
 */
export async function GET() {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    await connectDB();
    const records = await AbandonedCheckout.find({})
      .sort({ updatedAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({ success: true, data: records }, { status: 200 });
  } catch (error) {
    console.error("GET Abandoned Checkouts Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load incomplete checkouts" },
      { status: 500 }
    );
  }
}

/**
 * Public: Silently capture/upsert incomplete checkout when customer enters phone & cart items.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`abandoned:${ip}`, 20, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, message: "Too many requests" },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const rawPhone = String(body.phone ?? "").trim();
    if (!isValidPhoneNumber(rawPhone)) {
      return NextResponse.json(
        { success: false, message: "Valid phone number is required" },
        { status: 400 }
      );
    }

    const phone = normalizePhoneNumber(rawPhone);
    const items = Array.isArray(body.items) ? body.items.slice(0, 20) : [];
    if (items.length === 0) {
      return NextResponse.json(
        { success: false, message: "At least one cart item is required" },
        { status: 400 }
      );
    }

    const sanitizedItems = items.map((item: Record<string, unknown>) => ({
      productId: String(item.productId || item._id || ""),
      title: String(item.title || "Product").slice(0, 150),
      price: Math.max(0, Number(item.price) || 0),
      quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
      image: typeof item.image === "string" ? item.image : "",
    }));

    const subtotal = sanitizedItems.reduce(
      (sum: number, item: { price: number; quantity: number }) =>
        sum + item.price * item.quantity,
      0
    );

    await connectDB();

    const record = await AbandonedCheckout.findOneAndUpdate(
      { phone, status: "open" },
      {
        $set: {
          phone,
          name: typeof body.name === "string" ? body.name.trim().slice(0, 100) : undefined,
          address: typeof body.address === "string" ? body.address.trim().slice(0, 300) : undefined,
          city: typeof body.city === "string" ? body.city.trim().slice(0, 80) : undefined,
          items: sanitizedItems,
          subtotal: Math.round(subtotal * 100) / 100,
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json(
      { success: true, data: { _id: record._id } },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST Abandoned Checkout Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save incomplete checkout" },
      { status: 500 }
    );
  }
}
