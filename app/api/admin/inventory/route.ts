import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";

import { requireStaff } from "@/lib/auth";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import connectDB from "@/lib/db";
import { getEffectiveProductStock, isLowStock } from "@/lib/inventory";
import Product from "@/models/Product";
import StockMovement, { type StockMovementType } from "@/models/StockMovement";

const ALLOWED_ADJUSTMENT_TYPES = new Set<StockMovementType>([
  "restock",
  "adjustment",
  "damage",
  "return",
]);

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

    const [products, recentMovements] = await Promise.all([
      Product.find({})
        .select("title sku price costPrice stock lowStockThreshold variants category")
        .lean(),
      StockMovement.find({})
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
    ]);

    let totalUnits = 0;
    let totalRetailValue = 0;
    let totalCostValue = 0;
    let outOfStockCount = 0;

    const lowStockProducts: Array<{
      _id: unknown;
      title: string;
      sku?: string;
      stock: number;
      lowStockThreshold: number;
      category: string;
    }> = [];

    for (const product of products) {
      const effectiveStock = getEffectiveProductStock(product);
      totalUnits += effectiveStock;
      totalRetailValue += effectiveStock * (product.price || 0);
      totalCostValue += effectiveStock * (product.costPrice ?? product.price ?? 0);

      if (effectiveStock === 0) {
        outOfStockCount += 1;
      }

      if (isLowStock(product)) {
        lowStockProducts.push({
          _id: product._id,
          title: product.title,
          sku: product.sku,
          stock: effectiveStock,
          lowStockThreshold: product.lowStockThreshold ?? 5,
          category: product.category,
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          summary: {
            totalProducts: products.length,
            totalUnits,
            outOfStockCount,
            lowStockCount: lowStockProducts.length,
            totalRetailValue: Math.round(totalRetailValue * 100) / 100,
            totalCostValue: Math.round(totalCostValue * 100) / 100,
          },
          lowStockProducts,
          recentMovements,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET Admin Inventory Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load inventory overview" },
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

    const { productId, variantSku, type, quantityDelta, note } = body as {
      productId?: string;
      variantSku?: string;
      type?: StockMovementType;
      quantityDelta?: number;
      note?: string;
    };

    if (!productId || !isValidObjectId(productId)) {
      return NextResponse.json(
        { success: false, message: "Valid productId is required" },
        { status: 400 }
      );
    }

    if (!type || !ALLOWED_ADJUSTMENT_TYPES.has(type)) {
      return NextResponse.json(
        { success: false, message: "Invalid stock movement type" },
        { status: 400 }
      );
    }

    const delta = Math.trunc(Number(quantityDelta));
    if (!Number.isFinite(delta) || delta === 0) {
      return NextResponse.json(
        { success: false, message: "quantityDelta must be a non-zero integer" },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    let previousStock = product.stock;
    let newStock = product.stock;
    const normalizedSku = variantSku?.trim().toUpperCase();

    if (normalizedSku && Array.isArray(product.variants) && product.variants.length > 0) {
      const variant = product.variants.find((v) => v.sku === normalizedSku);
      if (!variant) {
        return NextResponse.json(
          { success: false, message: `Variant SKU ${normalizedSku} not found` },
          { status: 404 }
        );
      }
      previousStock = variant.stock;
      newStock = previousStock + delta;
      if (newStock < 0) {
        return NextResponse.json(
          { success: false, message: "Stock cannot drop below zero" },
          { status: 400 }
        );
      }
      variant.stock = newStock;
      product.stock = getEffectiveProductStock(product);
    } else {
      previousStock = product.stock;
      newStock = previousStock + delta;
      if (newStock < 0) {
        return NextResponse.json(
          { success: false, message: "Stock cannot drop below zero" },
          { status: 400 }
        );
      }
      product.stock = newStock;
    }

    await product.save();

    const movement = await StockMovement.create({
      product: product._id,
      productTitle: product.title,
      variantSku: normalizedSku || undefined,
      type,
      quantityDelta: delta,
      previousStock,
      newStock,
      note: typeof note === "string" ? note.trim().slice(0, 300) : undefined,
      performedBy: auth.user?.id && isValidObjectId(auth.user.id) ? auth.user.id : undefined,
    });

    invalidateCacheTags([CACHE_TAGS.PRODUCTS], ["/", "/products", `/products/${product._id}`]);

    return NextResponse.json(
      {
        success: true,
        data: {
          productId: product._id,
          stock: product.stock,
          movement,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST Admin Inventory Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to adjust stock" },
      { status: 500 }
    );
  }
}
