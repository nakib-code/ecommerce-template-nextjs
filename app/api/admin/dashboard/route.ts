import { NextResponse } from "next/server";

import { requireStaff } from "@/lib/auth";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Product from "@/models/Product";
import Order from "@/models/Order";
import AbandonedCheckout from "@/models/AbandonedCheckout";

export async function GET() {
  try {
    const auth = await requireStaff();

    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: auth.message,
        },
        {
          status: auth.status,
        }
      );
    }

    await connectDB();

    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const currentYear = now.getUTCFullYear();
    const yearStart = new Date(Date.UTC(currentYear, 0, 1));
    const nextYearStart = new Date(Date.UTC(currentYear + 1, 0, 1));

    const [
      totalUsers,
      totalProducts,
      totalOrders,
      revenue,
      recentOrders,
      lowStockProducts,
      sales,
      statusAggregation,
      todayStats,
      abandonedCount,
    ] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([
        {
          $match: {
            isPaid: true,
            status: { $ne: "Cancelled" },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: {
              $sum: "$totalPrice",
            },
          },
        },
      ]),
      Order.find()
        .select(
          "user shippingAddress.name totalPrice status isPaid paymentMethod createdAt"
        )
        .populate("user", "name email")
        .sort({
          createdAt: -1,
        })
        .limit(5)
        .lean(),
      Product.find({
        stock: {
          $lte: 5,
        },
      })
        .select("title stock price images")
        .sort({
          stock: 1,
        })
        .limit(5)
        .lean(),
      Order.aggregate([
        {
          $match: {
            isPaid: true,
            status: { $ne: "Cancelled" },
            createdAt: {
              $gte: yearStart,
              $lt: nextYearStart,
            },
          },
        },
        {
          $group: {
            _id: {
              month: {
                $month: "$createdAt",
              },
            },
            revenue: {
              $sum: "$totalPrice",
            },
          },
        },
        {
          $sort: {
            "_id.month": 1,
          },
        },
      ]),
      Order.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: todayStart },
          },
        },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            revenue: {
              $sum: {
                $cond: [
                  { $ne: ["$status", "Cancelled"] },
                  "$totalPrice",
                  0,
                ],
              },
            },
          },
        },
      ]),
      AbandonedCheckout.countDocuments({ status: "open" }).catch(() => 0),
    ]);

    const orderStatusCounts = {
      Pending: 0,
      Processing: 0,
      Delivered: 0,
      Cancelled: 0,
    };

    for (const row of statusAggregation as Array<{
      _id: keyof typeof orderStatusCounts;
      count: number;
    }>) {
      if (row._id in orderStatusCounts) {
        orderStatusCounts[row._id] = row.count;
      }
    }

    const todayOrders = todayStats[0]?.count || 0;
    const todayRevenue = todayStats[0]?.revenue || 0;

    const totalRevenue = revenue[0]?.totalRevenue || 0;

    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const monthlySales = monthNames.map(
      (month, index) => {
        const current = sales.find(
          (item: {
            _id: {
              month: number;
            };
            revenue: number;
          }) =>
            item._id.month === index + 1
        );

        return {
          month,
          revenue: current?.revenue ?? 0,
        };
      }
    );

    // =========================
    // Response
    // =========================

    return NextResponse.json({
      success: true,
      data: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
        todayOrders,
        todayRevenue,
        abandonedCount,
        orderStatusCounts,
        recentOrders,
        lowStockProducts,
        monthlySales,
      },
    });
  } catch (error) {
    console.error(
      "Dashboard API Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to load dashboard",
      },
      {
        status: 500,
      }
    );
  }
}