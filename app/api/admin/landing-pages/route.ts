import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import {
  buildDefaultLandingPackages,
  normalizeLandingSlug,
} from "@/lib/landing-page";
import LandingPage from "@/models/LandingPage";
import Product from "@/models/Product";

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

    const pages = await LandingPage.find({})
      .populate("product", "title price images stock")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: pages }, { status: 200 });
  } catch (error) {
    console.error("GET Admin Landing Pages Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load landing pages" },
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

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const productId = String(body.productId ?? "").trim();
    const headline = String(body.headline ?? "").trim();
    const rawSlug = String(body.slug ?? headline);
    const slug = normalizeLandingSlug(rawSlug);

    if (!isValidObjectId(productId)) {
      return NextResponse.json(
        { success: false, message: "Valid productId is required" },
        { status: 400 }
      );
    }

    if (!headline || headline.length < 3) {
      return NextResponse.json(
        { success: false, message: "Headline must be at least 3 characters" },
        { status: 400 }
      );
    }

    if (!slug || slug.length < 2) {
      return NextResponse.json(
        { success: false, message: "Valid URL slug is required (e.g. eid-panjabi)" },
        { status: 400 }
      );
    }

    await connectDB();

    const [product, existing] = await Promise.all([
      Product.findById(productId).select("title price").lean(),
      LandingPage.findOne({ slug }).lean(),
    ]);

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Selected product not found" },
        { status: 404 }
      );
    }

    if (existing) {
      return NextResponse.json(
        { success: false, message: `Landing page "/lp/${slug}" already exists` },
        { status: 409 }
      );
    }

    const benefits = Array.isArray(body.benefits)
      ? body.benefits
          .map((b: unknown) => String(b).trim())
          .filter(Boolean)
          .slice(0, 10)
      : [
          "১০০% প্রিমিয়াম কোয়ালিটি গ্যারান্টি",
          "সারাদেশে দ্রুত ক্যাশ অন ডেলিভারি",
          "ডেলিভারি ম্যানের সামনে দেখে নেওয়ার সুবিধা",
        ];

    const packages =
      Array.isArray(body.packages) && body.packages.length > 0
        ? body.packages
        : buildDefaultLandingPackages(product.price);

    const created = await LandingPage.create({
      slug,
      product: product._id,
      headline,
      subheadline:
        typeof body.subheadline === "string"
          ? body.subheadline.trim()
          : undefined,
      badgeText:
        typeof body.badgeText === "string" && body.badgeText.trim()
          ? body.badgeText.trim()
          : "স্পেশাল অফার",
      themeColor: ["slate", "emerald", "rose", "amber"].includes(body.themeColor)
        ? body.themeColor
        : "slate",
      benefits,
      packages,
      isActive: true,
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    console.error("POST Admin Landing Page Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create landing page" },
      { status: 500 }
    );
  }
}
