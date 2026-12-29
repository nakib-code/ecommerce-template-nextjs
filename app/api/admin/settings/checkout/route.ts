import { NextRequest, NextResponse } from "next/server";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import StoreSettings from "@/models/StoreSettings";

export async function GET() {
  try {
    await connectDB();
    const doc = await StoreSettings.collection.findOne(
      { key: "store" },
      { projection: { showCheckoutEmail: 1, bdCourierApiKey: 1 } }
    );

    const showCheckoutEmail = Boolean(doc?.showCheckoutEmail);
    const hasBdCourierApiKey = Boolean(
      typeof doc?.bdCourierApiKey === "string" && doc.bdCourierApiKey.trim()
    );

    return NextResponse.json({
      success: true,
      data: {
        showCheckoutEmail,
        hasBdCourierApiKey,
      },
    });
  } catch (error) {
    console.error("Checkout settings GET error:", error);
    return NextResponse.json({
      success: true,
      data: {
        showCheckoutEmail: false,
        hasBdCourierApiKey: false,
      },
    });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const body = (await req.json()) as {
      showCheckoutEmail?: boolean;
      bdCourierApiKey?: string;
    };

    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof body.showCheckoutEmail === "boolean") {
      update.showCheckoutEmail = body.showCheckoutEmail;
    }
    if (typeof body.bdCourierApiKey === "string") {
      update.bdCourierApiKey = body.bdCourierApiKey.trim();
    }

    await connectDB();
    await StoreSettings.collection.updateOne(
      { key: "store" },
      {
        $set: update,
        $setOnInsert: { key: "store", createdAt: new Date() },
      },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      data: {
        showCheckoutEmail: Boolean(update.showCheckoutEmail),
      },
    });
  } catch (error) {
    console.error("Checkout settings PATCH error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save checkout settings" },
      { status: 500 }
    );
  }
}
