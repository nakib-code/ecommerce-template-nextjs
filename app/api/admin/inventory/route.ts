import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId, Types } from "mongoose";

import { requireStaff } from "@/lib/auth";
import { CACHE_TAGS, invalidateCacheTags } from "@/lib/cache";
import connectDB from "@/lib/db";
import { getEffectiveProductStock, isLowStock } from "@/lib/inventory";
import Order from "@/models/Order";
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

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [rawProducts, recentMovements, recentOrders] = await Promise.all([
      Product.collection
        .find(
          {},
          {
            projection: {
              title: 1,
              sku: 1,
              price: 1,
              costPrice: 1,
              stock: 1,
              lowStockThreshold: 1,
              variants: 1,
              category: 1,
              supplierName: 1,
              supplierPhone: 1,
              createdAt: 1,
            },
          }
        )
        .toArray(),
      StockMovement.find({}).sort({ createdAt: -1 }).limit(50).lean(),
      Order.collection
        .find(
          {
            createdAt: { $gte: thirtyDaysAgo },
            status: { $ne: "Cancelled" },
          },
          { projection: { orderItems: 1 } }
        )
        .toArray(),
    ]);

    // Aggregate 30-day unit sales per product
    const soldMap = new Map<string, number>();
    for (const order of recentOrders) {
      const items = Array.isArray(order.orderItems) ? order.orderItems : [];
      for (const item of items) {
        const pid = String(item?.product || "");
        const qty = Number(item?.quantity || 0);
        if (pid && qty > 0) {
          soldMap.set(pid, (soldMap.get(pid) || 0) + qty);
        }
      }
    }

    let totalUnits = 0;
    let totalRetailValue = 0;
    let totalCostValue = 0;
    let outOfStockCount = 0;
    let fastMovingCount = 0;
    let deadStockCount = 0;

    const allProducts: Array<{
      _id: string;
      title: string;
      sku?: string;
      category: string;
      price: number;
      costPrice: number;
      stock: number;
      lowStockThreshold: number;
      soldLast30Days: number;
      isLowStock: boolean;
      isFastMoving: boolean;
      isDeadStock: boolean;
      supplierName: string;
      supplierPhone: string;
    }> = [];

    const lowStockProducts: Array<{
      _id: string;
      title: string;
      sku?: string;
      stock: number;
      lowStockThreshold: number;
      category: string;
    }> = [];

    for (const doc of rawProducts) {
      const id = String(doc._id);
      const price = Number(doc.price || 0);
      const costPrice = Number(doc.costPrice ?? doc.price ?? 0);
      const threshold = Number(doc.lowStockThreshold ?? 5);
      const effectiveStock = getEffectiveProductStock({
        stock: Number(doc.stock || 0),
        variants: Array.isArray(doc.variants) ? doc.variants : undefined,
      });

      totalUnits += effectiveStock;
      totalRetailValue += effectiveStock * price;
      totalCostValue += effectiveStock * costPrice;

      if (effectiveStock === 0) outOfStockCount += 1;

      const low = isLowStock({
        stock: effectiveStock,
        lowStockThreshold: threshold,
      });

      const soldLast30Days = soldMap.get(id) || 0;
      const isFastMoving =
        soldLast30Days >= 5 ||
        (soldLast30Days > 0 && effectiveStock <= soldLast30Days);
      const isDeadStock = effectiveStock > 0 && soldLast30Days === 0;

      if (isFastMoving) fastMovingCount += 1;
      if (isDeadStock) deadStockCount += 1;

      if (low) {
        lowStockProducts.push({
          _id: id,
          title: String(doc.title || ""),
          sku: typeof doc.sku === "string" ? doc.sku : undefined,
          stock: effectiveStock,
          lowStockThreshold: threshold,
          category: String(doc.category || ""),
        });
      }

      allProducts.push({
        _id: id,
        title: String(doc.title || ""),
        sku: typeof doc.sku === "string" ? doc.sku : undefined,
        category: String(doc.category || ""),
        price,
        costPrice,
        stock: effectiveStock,
        lowStockThreshold: threshold,
        soldLast30Days,
        isLowStock: low,
        isFastMoving,
        isDeadStock,
        supplierName:
          typeof doc.supplierName === "string" ? doc.supplierName : "",
        supplierPhone:
          typeof doc.supplierPhone === "string" ? doc.supplierPhone : "",
      });
    }

    const roundedRetail = Math.round(totalRetailValue * 100) / 100;
    const roundedCost = Math.round(totalCostValue * 100) / 100;
    const potentialProfit = Math.round((roundedRetail - roundedCost) * 100) / 100;

    return NextResponse.json(
      {
        success: true,
        data: {
          summary: {
            totalProducts: allProducts.length,
            totalUnits,
            outOfStockCount,
            lowStockCount: lowStockProducts.length,
            fastMovingCount,
            deadStockCount,
            totalRetailValue: roundedRetail,
            totalCostValue: roundedCost,
            potentialProfit,
          },
          allProducts,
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

    if (
      normalizedSku &&
      Array.isArray(product.variants) &&
      product.variants.length > 0
    ) {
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
      performedBy:
        auth.user?.id && isValidObjectId(auth.user.id)
          ? auth.user.id
          : undefined,
    });

    invalidateCacheTags(
      [CACHE_TAGS.PRODUCTS],
      ["/", "/products", `/products/${product._id}`]
    );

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

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const body = (await req.json().catch(() => null)) as {
      productId?: string;
      supplierName?: string;
      supplierPhone?: string;
      costPrice?: number;
    } | null;

    if (!body?.productId || !isValidObjectId(body.productId)) {
      return NextResponse.json(
        { success: false, message: "Valid productId is required" },
        { status: 400 }
      );
    }

    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof body.supplierName === "string") {
      update.supplierName = body.supplierName.trim().slice(0, 120);
    }
    if (typeof body.supplierPhone === "string") {
      update.supplierPhone = body.supplierPhone.trim().slice(0, 30);
    }
    if (typeof body.costPrice === "number" && Number.isFinite(body.costPrice) && body.costPrice >= 0) {
      update.costPrice = body.costPrice;
    }

    await connectDB();
    await Product.collection.updateOne(
      { _id: new Types.ObjectId(body.productId) },
      { $set: update }
    );

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("PATCH Admin Inventory Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update supplier/cost info" },
      { status: 500 }
    );
  }
}
