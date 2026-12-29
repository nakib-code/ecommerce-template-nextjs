import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import {
  getAboutPageContent,
  normalizeAboutContent,
  type AboutPageContent,
} from "@/lib/about-settings";
import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import StoreSettings from "@/models/StoreSettings";

export async function GET() {
  try {
    const data = await getAboutPageContent();
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error("About settings GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load About page settings" },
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

    const body = (await req.json().catch(() => null)) as
      | Partial<AboutPageContent>
      | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid payload" },
        { status: 400 }
      );
    }

    const normalized = normalizeAboutContent(body);

    await connectDB();
    await StoreSettings.collection.updateOne(
      { key: "store" },
      {
        $set: {
          aboutPage: normalized,
          updatedAt: new Date(),
        },
        $setOnInsert: {
          key: "store",
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");

    return NextResponse.json(
      { success: true, data: normalized },
      { status: 200 }
    );
  } catch (error) {
    console.error("About settings PATCH error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save About page settings" },
      { status: 500 }
    );
  }
}
