import { NextRequest, NextResponse } from "next/server";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import StoreSettings from "@/models/StoreSettings";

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
    const doc = await StoreSettings.collection.findOne(
      { key: "store" },
      {
        projection: {
          steadfastApiKey: 1,
          steadfastSecretKey: 1,
          pathaoAccessToken: 1,
          pathaoStoreId: 1,
          pathaoBaseUrl: 1,
          redxApiToken: 1,
          customCourierName: 1,
          customTrackingUrl: 1,
        },
      }
    );

    const steadfastConfigured = Boolean(
      (doc?.steadfastApiKey && doc?.steadfastSecretKey) ||
        (process.env.STEADFAST_API_KEY && process.env.STEADFAST_SECRET_KEY)
    );
    const pathaoConfigured = Boolean(
      (doc?.pathaoAccessToken && doc?.pathaoStoreId) ||
        (process.env.PATHAO_ACCESS_TOKEN && process.env.PATHAO_STORE_ID)
    );
    const redxConfigured = Boolean(
      doc?.redxApiToken || process.env.REDX_API_TOKEN
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          steadfastConfigured,
          pathaoConfigured,
          redxConfigured,
          pathaoStoreId: String(
            doc?.pathaoStoreId || process.env.PATHAO_STORE_ID || ""
          ),
          pathaoBaseUrl: String(
            doc?.pathaoBaseUrl ||
              process.env.PATHAO_BASE_URL ||
              "https://api-hermes.pathao.com"
          ),
          customCourierName: String(doc?.customCourierName || ""),
          customTrackingUrl: String(doc?.customTrackingUrl || ""),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET Courier Settings Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load courier settings" },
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
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const update: Record<string, string> = {};
    if (typeof body.steadfastApiKey === "string" && body.steadfastApiKey.trim()) {
      update.steadfastApiKey = body.steadfastApiKey.trim();
    }
    if (
      typeof body.steadfastSecretKey === "string" &&
      body.steadfastSecretKey.trim()
    ) {
      update.steadfastSecretKey = body.steadfastSecretKey.trim();
    }
    if (
      typeof body.pathaoAccessToken === "string" &&
      body.pathaoAccessToken.trim()
    ) {
      update.pathaoAccessToken = body.pathaoAccessToken.trim();
    }
    if (typeof body.pathaoStoreId === "string") {
      update.pathaoStoreId = body.pathaoStoreId.trim();
    }
    if (typeof body.pathaoBaseUrl === "string" && body.pathaoBaseUrl.trim()) {
      update.pathaoBaseUrl = body.pathaoBaseUrl.trim();
    }
    if (typeof body.redxApiToken === "string" && body.redxApiToken.trim()) {
      update.redxApiToken = body.redxApiToken.trim();
    }
    if (typeof body.customCourierName === "string") {
      update.customCourierName = body.customCourierName.trim();
    }
    if (typeof body.customTrackingUrl === "string") {
      update.customTrackingUrl = body.customTrackingUrl.trim();
    }

    await connectDB();
    if (Object.keys(update).length > 0) {
      await StoreSettings.collection.updateOne(
        { key: "store" },
        { $set: update },
        { upsert: true }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("PATCH Courier Settings Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save courier settings" },
      { status: 500 }
    );
  }
}
