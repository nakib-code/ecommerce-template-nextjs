import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";

import connectDB from "@/lib/db";
import { normalizePhoneNumber } from "@/lib/order-validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import Order from "@/models/Order";

export async function GET(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`track:${ip}`, 30, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, message: "Too many tracking requests. Try again shortly." },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(req.url);
    const rawOrderId = (searchParams.get("orderId") || "").trim().replace(/^#/, "");
    const rawPhone = (searchParams.get("phone") || "").trim();

    if (!rawOrderId || !rawPhone) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter both Order ID and Phone Number.",
        },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizePhoneNumber(rawPhone);
    await connectDB();

    let orderDoc: Record<string, unknown> | null = null;

    if (isValidObjectId(rawOrderId)) {
      orderDoc = (await Order.collection.findOne({
        _id: new (await import("mongoose")).Types.ObjectId(rawOrderId),
      })) as Record<string, unknown> | null;
    } else {
      // Match by phone and suffix of Order ID (e.g. last 6-8 characters)
      const candidates = await Order.collection
        .find({
          $or: [
            { normalizedPhone },
            { "shippingAddress.phone": rawPhone },
          ],
        })
        .sort({ createdAt: -1 })
        .limit(20)
        .toArray();

      const lowerNeedle = rawOrderId.toLowerCase();
      orderDoc =
        (candidates.find((doc) =>
          String(doc._id).toLowerCase().endsWith(lowerNeedle)
        ) as Record<string, unknown> | undefined) ?? null;
    }

    if (!orderDoc) {
      return NextResponse.json(
        { success: false, message: "No matching order found." },
        { status: 404 }
      );
    }

    const shipping = (orderDoc.shippingAddress || {}) as {
      city?: string;
      phone?: string;
      deliveryArea?: string;
    };

    const docPhone = normalizePhoneNumber(
      String(orderDoc.normalizedPhone || shipping.phone || "")
    );
    if (docPhone && normalizedPhone && docPhone !== normalizedPhone) {
      return NextResponse.json(
        { success: false, message: "Order ID and Phone Number do not match." },
        { status: 404 }
      );
    }

    const items = Array.isArray(orderDoc.orderItems) ? orderDoc.orderItems : [];
    const courier = (orderDoc.courier || null) as {
      provider?: string;
      consignmentId?: string;
      trackingCode?: string;
      status?: string;
      dispatchedAt?: string;
    } | null;

    return NextResponse.json(
      {
        success: true,
        data: {
          _id: String(orderDoc._id),
          shortId: String(orderDoc._id).slice(-8).toUpperCase(),
          status: String(orderDoc.status || "Pending"),
          isPaid: Boolean(orderDoc.isPaid),
          totalPrice: Number(orderDoc.totalPrice || 0),
          itemCount: items.reduce(
            (sum: number, i: { quantity?: number }) =>
              sum + Number(i.quantity || 1),
            0
          ),
          originCity: "Dhaka Hub",
          destinationCity: shipping.city || "Bangladesh",
          deliveryArea: shipping.deliveryArea || "INSIDE_DHAKA",
          createdAt: orderDoc.createdAt,
          updatedAt: orderDoc.updatedAt,
          courier,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET Track Order Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to track order" },
      { status: 500 }
    );
  }
}
