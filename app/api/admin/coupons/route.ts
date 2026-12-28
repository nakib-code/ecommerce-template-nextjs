import { NextRequest, NextResponse } from "next/server";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import { normalizeCouponCode } from "@/lib/inventory";
import Coupon from "@/models/Coupon";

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
    const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ success: true, data: coupons }, { status: 200 });
  } catch (error) {
    console.error("GET Admin Coupons Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch coupons" },
      { status: 500 }
    );
  }
}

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

    const code = normalizeCouponCode(String(body.code ?? ""));
    const discountType = body.discountType === "fixed" ? "fixed" : "percentage";
    const discountValue = Number(body.discountValue);

    if (!code || code.length < 2) {
      return NextResponse.json(
        { success: false, message: "Coupon code must be at least 2 characters" },
        { status: 400 }
      );
    }

    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      return NextResponse.json(
        { success: false, message: "discountValue must be greater than 0" },
        { status: 400 }
      );
    }

    if (discountType === "percentage" && discountValue > 100) {
      return NextResponse.json(
        { success: false, message: "Percentage discount cannot exceed 100%" },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await Coupon.findOne({ code }).lean();
    if (existing) {
      return NextResponse.json(
        { success: false, message: `Coupon code "${code}" already exists` },
        { status: 409 }
      );
    }

    const coupon = await Coupon.create({
      code,
      discountType,
      discountValue,
      minOrderAmount: Math.max(0, Number(body.minOrderAmount) || 0),
      maxDiscountAmount:
        body.maxDiscountAmount != null && Number(body.maxDiscountAmount) > 0
          ? Number(body.maxDiscountAmount)
          : undefined,
      usageLimit:
        body.usageLimit != null && Number(body.usageLimit) >= 1
          ? Math.floor(Number(body.usageLimit))
          : undefined,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined,
      isActive: body.isActive !== false,
    });

    return NextResponse.json({ success: true, data: coupon }, { status: 201 });
  } catch (error) {
    console.error("POST Admin Coupon Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create coupon" },
      { status: 500 }
    );
  }
}
