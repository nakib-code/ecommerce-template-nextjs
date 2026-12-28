import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import LandingPage from "@/models/LandingPage";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid landing page ID" },
        { status: 400 }
      );
    }

    await connectDB();
    const deleted = await LandingPage.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Landing page not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE Landing Page Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete landing page" },
      { status: 500 }
    );
  }
}
