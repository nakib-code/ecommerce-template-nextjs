import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import Expense, { type ExpenseCategory } from "@/models/Expense";
import Order from "@/models/Order";
import Product from "@/models/Product";
import StockMovement from "@/models/StockMovement";

const ALLOWED_CATEGORIES = new Set<ExpenseCategory>([
  "ads",
  "packaging",
  "return_loss",
  "other",
]);

function getStartDate(range: string): Date | null {
  const now = new Date();
  if (range === "today") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  if (range === "7d") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  if (range === "30d") {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  return null;
}

export async function GET(req: NextRequest) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const range = req.nextUrl.searchParams.get("range") || "30d";
    const startDate = getStartDate(range);

    await connectDB();

    const dateFilter = startDate ? { createdAt: { $gte: startDate } } : {};
    const expenseDateFilter = startDate ? { date: { $gte: startDate } } : {};

    const [products, deliveredOrders, damageMovements, expenses] =
      await Promise.all([
        Product.collection
          .find({}, { projection: { title: 1, price: 1, costPrice: 1 } })
          .toArray(),
        Order.collection
          .find(
            {
              status: "Delivered",
              ...dateFilter,
            },
            { projection: { orderItems: 1, subtotal: 1, totalPrice: 1 } }
          )
          .toArray(),
        StockMovement.find({
          type: "damage",
          ...dateFilter,
        }).lean(),
        Expense.find(expenseDateFilter).sort({ date: -1 }).limit(100).lean(),
      ]);

    const productCostMap = new Map<string, { title: string; costPrice: number }>();
    for (const p of products) {
      const id = String(p._id);
      const cost =
        typeof p.costPrice === "number" && Number.isFinite(p.costPrice)
          ? p.costPrice
          : Number(p.price || 0);
      productCostMap.set(id, {
        title: String(p.title || ""),
        costPrice: cost,
      });
    }

    let deliveredRevenue = 0;
    let cogs = 0;

    const productStats = new Map<
      string,
      {
        productId: string;
        title: string;
        soldUnits: number;
        revenue: number;
        cost: number;
      }
    >();

    for (const order of deliveredOrders) {
      const items = Array.isArray(order.orderItems) ? order.orderItems : [];
      for (const item of items) {
        const pid = String(item?.product || "");
        const qty = Number(item?.quantity || 0);
        const unitPrice = Number(item?.price || 0);
        if (!pid || qty <= 0) continue;

        const info = productCostMap.get(pid);
        const unitCost = info ? info.costPrice : unitPrice;
        const itemRev = unitPrice * qty;
        const itemCost = unitCost * qty;

        deliveredRevenue += itemRev;
        cogs += itemCost;

        const existing = productStats.get(pid) || {
          productId: pid,
          title: String(item?.title || info?.title || "Product"),
          soldUnits: 0,
          revenue: 0,
          cost: 0,
        };
        existing.soldUnits += qty;
        existing.revenue += itemRev;
        existing.cost += itemCost;
        productStats.set(pid, existing);
      }
    }

    let damageLoss = 0;
    for (const m of damageMovements) {
      const pid = String(m.product || "");
      const info = productCostMap.get(pid);
      const unitCost = info ? info.costPrice : 0;
      damageLoss += Math.abs(Number(m.quantityDelta || 0)) * unitCost;
    }

    const totalExpenses = expenses.reduce(
      (sum, e) => sum + Number(e.amount || 0),
      0
    );

    const netProfit = deliveredRevenue - cogs - damageLoss - totalExpenses;
    const profitMargin =
      deliveredRevenue > 0
        ? Math.round((netProfit / deliveredRevenue) * 1000) / 10
        : 0;

    const productBreakdown = Array.from(productStats.values())
      .map((row) => {
        const profit = row.revenue - row.cost;
        const margin =
          row.revenue > 0 ? Math.round((profit / row.revenue) * 1000) / 10 : 0;
        return {
          ...row,
          profit: Math.round(profit * 100) / 100,
          margin,
        };
      })
      .sort((a, b) => b.profit - a.profit);

    return NextResponse.json({
      success: true,
      data: {
        range,
        summary: {
          deliveredOrdersCount: deliveredOrders.length,
          deliveredRevenue: Math.round(deliveredRevenue * 100) / 100,
          cogs: Math.round(cogs * 100) / 100,
          damageLoss: Math.round(damageLoss * 100) / 100,
          totalExpenses: Math.round(totalExpenses * 100) / 100,
          netProfit: Math.round(netProfit * 100) / 100,
          profitMargin,
        },
        productBreakdown,
        expenses: expenses.map((e) => ({
          _id: String(e._id),
          title: e.title,
          category: e.category,
          amount: e.amount,
          date: e.date,
          note: e.note || "",
        })),
      },
    });
  } catch (error) {
    console.error("Profit-Loss GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load profit & loss report" },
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

    const body = (await req.json().catch(() => null)) as {
      title?: string;
      category?: ExpenseCategory;
      amount?: number;
      date?: string;
      note?: string;
    } | null;

    const title = String(body?.title || "").trim();
    const amount = Number(body?.amount);
    const category: ExpenseCategory =
      body?.category && ALLOWED_CATEGORIES.has(body.category)
        ? body.category
        : "other";

    if (!title || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { success: false, message: "Valid title and amount > 0 required" },
        { status: 400 }
      );
    }

    await connectDB();

    const expense = await Expense.create({
      title: title.slice(0, 140),
      category,
      amount,
      date: body?.date ? new Date(body.date) : new Date(),
      note: typeof body?.note === "string" ? body.note.trim().slice(0, 250) : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          _id: String(expense._id),
          title: expense.title,
          category: expense.category,
          amount: expense.amount,
          date: expense.date,
          note: expense.note || "",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Profit-Loss POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to add expense" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireStaff();
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const id = req.nextUrl.searchParams.get("id")?.trim() || "";
    if (!id || !isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Valid expense ID is required" },
        { status: 400 }
      );
    }

    await connectDB();
    await Expense.findByIdAndDelete(id);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Profit-Loss DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete expense" },
      { status: 500 }
    );
  }
}
