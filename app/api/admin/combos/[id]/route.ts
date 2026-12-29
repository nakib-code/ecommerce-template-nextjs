import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import ComboPackage from "@/models/ComboPackage";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid combo ID" }, { status: 400 });
    }

    const body = await req.json();
    const update: Record<string, unknown> = {};

    if (typeof body.isActive === "boolean") update.isActive = body.isActive;
    if (typeof body.freeDelivery === "boolean") update.freeDelivery = body.freeDelivery;
    if (typeof body.title === "string" && body.title.trim()) {
      update.title = body.title.trim();
    }
    if (typeof body.subtitle === "string") update.subtitle = body.subtitle.trim();
    if (typeof body.badge === "string") update.badge = body.badge.trim();
    if (typeof body.comboPrice === "number" && body.comboPrice >= 0) {
      update.comboPrice = body.comboPrice;
    }

    await connectDB();
    const updated = await ComboPackage.findByIdAndUpdate(id, update, {
      new: true,
    }).lean();

    if (!updated) {
      return NextResponse.json({ error: "Combo package not found" }, { status: 404 });
    }

    revalidatePath("/combo");
    revalidatePath("/");

    return NextResponse.json({
      message: "Combo package updated",
      package: {
        _id: String(updated._id),
        isActive: updated.isActive,
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/combos/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update combo package" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid combo ID" }, { status: 400 });
    }

    await connectDB();
    const deleted = await ComboPackage.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Combo package not found" }, { status: 404 });
    }

    revalidatePath("/combo");
    revalidatePath("/");

    return NextResponse.json({ message: "Combo package deleted" });
  } catch (error) {
    console.error("DELETE /api/admin/combos/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete combo package" },
      { status: 500 }
    );
  }
}
