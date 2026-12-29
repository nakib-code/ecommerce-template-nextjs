import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import { getComboRuleSettings } from "@/lib/combo-settings";
import StoreSettings from "@/models/StoreSettings";

export async function GET() {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const rules = await getComboRuleSettings();
    return NextResponse.json({ rules });
  } catch (error) {
    console.error("GET /api/admin/settings/combo error:", error);
    return NextResponse.json(
      { error: "Failed to load combo rules" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const body = await req.json();
    const comboMinItems = Math.min(
      20,
      Math.max(2, Math.floor(Number(body.comboMinItems) || 3))
    );
    const comboDiscountType =
      body.comboDiscountType === "percentage" || body.comboDiscountType === "fixed"
        ? body.comboDiscountType
        : "none";
    const rawValue = Number(body.comboDiscountValue) || 0;
    const comboDiscountValue =
      comboDiscountType === "percentage"
        ? Math.min(90, Math.max(0, rawValue))
        : Math.max(0, rawValue);
    const comboFreeDelivery = Boolean(body.comboFreeDelivery);

    await connectDB();

    await StoreSettings.findOneAndUpdate(
      { key: "store" },
      {
        $set: {
          comboMinItems,
          comboDiscountType,
          comboDiscountValue,
          comboFreeDelivery,
        },
      },
      { upsert: true, new: true }
    );

    revalidatePath("/combo");
    revalidatePath("/");

    return NextResponse.json({
      message: "Combo discount rules saved",
      rules: {
        comboMinItems,
        comboDiscountType,
        comboDiscountValue,
        comboFreeDelivery,
      },
    });
  } catch (error) {
    console.error("PUT /api/admin/settings/combo error:", error);
    return NextResponse.json(
      { error: "Failed to save combo rules" },
      { status: 500 }
    );
  }
}
