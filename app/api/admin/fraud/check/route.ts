import { NextRequest, NextResponse } from "next/server";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import { checkPhoneFraudRisk } from "@/lib/fraud-check";
import { normalizePhoneNumber } from "@/lib/order-validation";
import BlockedPhone from "@/models/BlockedPhone";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const rawPhone = req.nextUrl.searchParams.get("phone")?.trim() || "";
    if (!rawPhone) {
      return NextResponse.json(
        { success: false, message: "Phone number is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const normalized = normalizePhoneNumber(rawPhone) || rawPhone;
    const [report, blockedDoc] = await Promise.all([
      checkPhoneFraudRisk(rawPhone),
      BlockedPhone.findOne({ phone: normalized }).lean(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        ...report,
        isBlocked: Boolean(blockedDoc),
        blockReason: blockedDoc?.reason || null,
      },
    });
  } catch (error) {
    console.error("Fraud check error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to check phone risk" },
      { status: 500 }
    );
  }
}
