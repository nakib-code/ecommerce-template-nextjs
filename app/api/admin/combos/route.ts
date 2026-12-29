import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import { getComboRuleSettings } from "@/lib/combo-settings";
import ComboPackage from "@/models/ComboPackage";
import Product from "@/models/Product";

export async function GET() {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    await connectDB();

    const [packages, rules, products] = await Promise.all([
      ComboPackage.find().sort({ sortOrder: 1, createdAt: -1 }).lean(),
      getComboRuleSettings(),
      Product.find()
        .select("_id title price stock images placement")
        .sort({ createdAt: -1 })
        .limit(200)
        .lean(),
    ]);

    const productMap = new Map(
      products.map((p) => [
        String(p._id),
        {
          _id: String(p._id),
          title: String(p.title || ""),
          price: Number(p.price || 0),
          stock: Number(p.stock || 0),
          image: p.images?.[0]?.url || "",
          placement: p.placement || "main",
        },
      ])
    );

    const formattedPackages = packages.map((pkg) => {
      const items = (pkg.items || [])
        .map((i) => {
          const p = productMap.get(String(i.productId));
          return {
            productId: String(i.productId),
            quantity: Number(i.quantity || 1),
            title: p?.title || "Unknown Product",
            price: p?.price || 0,
            stock: p?.stock || 0,
            image: p?.image || "",
          };
        });

      return {
        _id: String(pkg._id),
        title: pkg.title,
        subtitle: pkg.subtitle || "",
        badge: pkg.badge || "কম্বো অফার",
        image: pkg.image || items[0]?.image || "",
        items,
        regularPrice: Number(pkg.regularPrice || 0),
        comboPrice: Number(pkg.comboPrice || 0),
        freeDelivery: Boolean(pkg.freeDelivery),
        isActive: Boolean(pkg.isActive),
        sortOrder: Number(pkg.sortOrder || 0),
      };
    });

    return NextResponse.json({
      packages: formattedPackages,
      rules,
      products: Array.from(productMap.values()),
    });
  } catch (error) {
    console.error("GET /api/admin/combos error:", error);
    return NextResponse.json(
      { error: "Failed to load combo packages" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const body = await req.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const subtitle = typeof body.subtitle === "string" ? body.subtitle.trim() : "";
    const badge = typeof body.badge === "string" ? body.badge.trim() : "কম্বো অফার";
    const image = typeof body.image === "string" ? body.image.trim() : "";
    const comboPrice = Number(body.comboPrice);
    const freeDelivery = Boolean(body.freeDelivery);
    const isActive = body.isActive !== false;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!title) {
      return NextResponse.json(
        { error: "Combo title is required" },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Select at least 1 product for the combo package" },
        { status: 400 }
      );
    }

    if (!Number.isFinite(comboPrice) || comboPrice < 0) {
      return NextResponse.json(
        { error: "Valid combo price is required" },
        { status: 400 }
      );
    }

    const validItems: Array<{ productId: mongoose.Types.ObjectId; quantity: number }> = [];
    for (const item of rawItems) {
      if (!item?.productId || !mongoose.Types.ObjectId.isValid(String(item.productId))) {
        continue;
      }
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      validItems.push({
        productId: new mongoose.Types.ObjectId(String(item.productId)),
        quantity: qty,
      });
    }

    if (validItems.length === 0) {
      return NextResponse.json(
        { error: "No valid products provided" },
        { status: 400 }
      );
    }

    await connectDB();

    const products = await Product.find({
      _id: { $in: validItems.map((i) => i.productId) },
    })
      .select("_id price images")
      .lean();

    const priceMap = new Map(
      products.map((p) => [String(p._id), Number(p.price || 0)])
    );

    const calculatedRegularPrice = validItems.reduce((sum, item) => {
      const unitPrice = priceMap.get(String(item.productId)) || 0;
      return sum + unitPrice * item.quantity;
    }, 0);

    const regularPrice =
      Number.isFinite(Number(body.regularPrice)) && Number(body.regularPrice) > 0
        ? Number(body.regularPrice)
        : calculatedRegularPrice;

    const fallbackImage = image || products[0]?.images?.[0]?.url || "";

    const created = await ComboPackage.create({
      title,
      subtitle,
      badge: badge || "কম্বো অফার",
      image: fallbackImage,
      items: validItems,
      regularPrice,
      comboPrice,
      freeDelivery,
      isActive,
    });

    revalidatePath("/combo");
    revalidatePath("/");

    return NextResponse.json(
      {
        message: "Combo package created",
        package: {
          _id: String(created._id),
          title: created.title,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/combos error:", error);
    return NextResponse.json(
      { error: "Failed to create combo package" },
      { status: 500 }
    );
  }
}
