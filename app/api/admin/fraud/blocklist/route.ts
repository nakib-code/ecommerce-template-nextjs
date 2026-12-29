import { NextRequest, NextResponse } from "next/server";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import { normalizePhoneNumber } from "@/lib/order-validation";
import BlockedPhone from "@/models/BlockedPhone";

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
    const list = await BlockedPhone.find().sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      data: list.map((item) => ({
        _id: String(item._id),
        phone: item.phone,
        reason: item.reason || "",
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    console.error("Blocklist GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load blocklist" },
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

    const body = (await req.json()) as { phone?: string; reason?: string };
    const rawPhone = String(body.phone || "").trim();
    const normalized = normalizePhoneNumber(rawPhone) || rawPhone;

    if (!normalized || normalized.length < 6) {
      return NextResponse.json(
        { success: false, message: "Valid phone number is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const doc = await BlockedPhone.findOneAndUpdate(
      { phone: normalized },
      {
        $set: {
          phone: normalized,
          reason:
            String(body.reason || "").trim().slice(0, 200) ||
            "Fake / unreceived order",
          blockedBy: auth.user?.email || "admin",
        },
      },
      { upsert: true, new: true }
    ).lean();

    return NextResponse.json({
      success: true,
      data: {
        _id: String(doc._id),
        phone: doc.phone,
        reason: doc.reason || "",
        createdAt: doc.createdAt,
      },
    });
  } catch (error) {
    console.error("Blocklist POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to block phone number" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const phone = req.nextUrl.searchParams.get("phone")?.trim() || "";
    const id = req.nextUrl.searchParams.get("id")?.trim() || "";

    await connectDB();

    if (id) {
      await BlockedPhone.findByIdAndDelete(id);
    } else if (phone) {
      const normalized = normalizePhoneNumber(phone) || phone;
      await BlockedPhone.deleteOne({ phone: normalized });
    } else {
      return NextResponse.json(
        { success: false, message: "Phone or ID is required" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Blocklist DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to unblock phone number" },
      { status: 500 }
    );
  }
}
