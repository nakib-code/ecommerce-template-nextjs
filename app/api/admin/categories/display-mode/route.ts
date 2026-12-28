import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import StoreSettings from "@/models/StoreSettings";

const VALID_MODES = new Set(["with-image", "text-only"]);

export async function GET() {
  try {
    await connectDB();
    const doc = await StoreSettings.collection.findOne(
      { key: "store" },
      { projection: { categoryDisplayMode: 1 } }
    );
    return NextResponse.json(
      {
        success: true,
        data: {
          categoryDisplayMode: doc?.categoryDisplayMode || "with-image",
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET Category Display Mode Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load category display mode" },
      { status: 500 }
    );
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

    const body = await req.json().catch(() => null);
    const mode = String(body?.categoryDisplayMode ?? "").trim();

    if (!VALID_MODES.has(mode)) {
      return NextResponse.json(
        { success: false, message: "Invalid categoryDisplayMode" },
        { status: 400 }
      );
    }

    await connectDB();
    await StoreSettings.collection.updateOne(
      { key: "store" },
      { $set: { categoryDisplayMode: mode } },
      { upsert: true }
    );

    revalidatePath("/");

    return NextResponse.json(
      { success: true, data: { categoryDisplayMode: mode } },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH Category Display Mode Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update category display mode" },
      { status: 500 }
    );
  }
}
