import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import StoreSettings from "@/models/StoreSettings";

const VALID_TEMPLATES = new Set(["carousel", "split", "bento"]);

export async function GET() {
  try {
    await connectDB();
    const settings = await StoreSettings.collection.findOne(
      { key: "store" },
      { projection: { heroTemplate: 1 } }
    );
    return NextResponse.json(
      {
        success: true,
        data: { heroTemplate: settings?.heroTemplate || "carousel" },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET Hero Template Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load hero template" },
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
    const heroTemplate = String(body?.heroTemplate ?? "").trim();

    if (!VALID_TEMPLATES.has(heroTemplate)) {
      return NextResponse.json(
        { success: false, message: "Invalid heroTemplate value" },
        { status: 400 }
      );
    }

    await connectDB();
    await StoreSettings.collection.updateOne(
      { key: "store" },
      { $set: { heroTemplate } },
      { upsert: true }
    );

    revalidatePath("/");

    return NextResponse.json(
      { success: true, data: { heroTemplate } },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH Hero Template Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update hero template" },
      { status: 500 }
    );
  }
}
