import { NextRequest, NextResponse } from "next/server";

import connectDB from "@/lib/db";
import {
  calculateCouponDiscount,
  normalizeCouponCode,
} from "@/lib/inventory";
import Coupon from "@/models/Coupon";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const code = normalizeCouponCode(String(body.code ?? ""));
    const subtotal = Number(body.subtotal);

    if (!code) {
      return NextResponse.json(
        { success: false, message: "Please enter a coupon code" },
        { status: 400 }
      );
    }

    if (!Number.isFinite(subtotal) || subtotal < 0) {
      return NextResponse.json(
        { success: false, message: "Valid subtotal is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const coupon = await Coupon.findOne({ code }).lean();
    if (!coupon) {
      return NextResponse.json(
        { success: false, message: "Invalid coupon code" },
        { status: 404 }
      );
    }

    const evaluation = calculateCouponDiscount(coupon, subtotal);
    if (!evaluation.valid) {
      return NextResponse.json(
        { success: false, message: evaluation.reason || "Coupon cannot be applied" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          code: coupon.code,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          discountAmount: evaluation.discountAmount,
          finalSubtotal: evaluation.finalSubtotal,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST Validate Coupon Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to validate coupon" },
      { status: 500 }
    );
  }
}
