import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";

import { requireStaff } from "@/lib/auth";
import {
  dispatchParcelToCourier,
  type CourierProvider,
} from "@/lib/courier";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import StoreSettings from "@/models/StoreSettings";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const { orderId, provider, note, cityId, zoneId } = body as {
      orderId?: string;
      provider?: CourierProvider;
      note?: string;
      cityId?: number;
      zoneId?: number;
    };

    if (!orderId || !isValidObjectId(orderId)) {
      return NextResponse.json(
        { success: false, message: "Valid orderId is required" },
        { status: 400 }
      );
    }

    if (provider !== "steadfast" && provider !== "pathao") {
      return NextResponse.json(
        { success: false, message: "provider must be 'steadfast' or 'pathao'" },
        { status: 400 }
      );
    }

    await connectDB();

    const [order, storeDoc] = await Promise.all([
      Order.findById(orderId).lean(),
      StoreSettings.collection.findOne(
        { key: "store" },
        {
          projection: {
            steadfastApiKey: 1,
            steadfastSecretKey: 1,
            pathaoAccessToken: 1,
            pathaoStoreId: 1,
            pathaoBaseUrl: 1,
          },
        }
      ),
    ]);
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    const fullAddress = [
      order.shippingAddress?.address,
      order.shippingAddress?.city,
    ]
      .filter(Boolean)
      .join(", ");

    const dispatch = await dispatchParcelToCourier(
      provider,
      {
        invoice: String(order._id),
        recipientName: order.shippingAddress?.name || "Customer",
        recipientPhone: order.shippingAddress?.phone || "",
        recipientAddress: fullAddress,
        codAmount: order.isPaid ? 0 : order.totalPrice,
        note,
        cityId,
        zoneId,
      },
      {
        steadfastApiKey: storeDoc?.steadfastApiKey,
        steadfastSecretKey: storeDoc?.steadfastSecretKey,
        pathaoAccessToken: storeDoc?.pathaoAccessToken,
        pathaoStoreId: storeDoc?.pathaoStoreId,
        pathaoBaseUrl: storeDoc?.pathaoBaseUrl,
      }
    );

    // Save courier consignment & tracking code directly on the Order document
    await Order.collection.updateOne(
      { _id: order._id },
      {
        $set: {
          courier: {
            provider: dispatch.provider,
            consignmentId: dispatch.consignmentId,
            trackingCode: dispatch.trackingCode,
            status: dispatch.status,
            dispatchedAt: new Date(),
          },
        },
      }
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          orderId: order._id,
          provider: dispatch.provider,
          consignmentId: dispatch.consignmentId,
          trackingCode: dispatch.trackingCode,
          courierStatus: dispatch.status,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST Admin Courier Dispatch Error:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to dispatch order to courier",
      },
      { status: 500 }
    );
  }
}
