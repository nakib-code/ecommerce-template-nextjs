"use client";

import Link from "next/link";
import { ArrowUpRight, ShoppingBag } from "lucide-react";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";
import type { RecentOrder } from "@/types/dashboard.types";

interface Props {
  orders: RecentOrder[];
}

function statusPillClass(status: string): string {
  switch (status) {
    case "Delivered":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "Processing":
      return "bg-blue-50 text-blue-700 ring-blue-200";
    case "Cancelled":
      return "bg-red-50 text-red-700 ring-red-200";
    default:
      return "bg-amber-50 text-amber-700 ring-amber-200";
  }
}

export default function RecentOrders({ orders }: Props) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-950">
            {isBn ? "সাম্প্রতিক অর্ডার" : "Recent Orders"}
          </h2>
          <p className="text-xs text-slate-500">
            {isBn ? "সর্বশেষ কাস্টমার অর্ডারসমূহ" : "Latest customer purchases"}
          </p>
        </div>

        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
        >
          {isBn ? "সব দেখুন" : "View All"}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-white shadow-xs">
            <ShoppingBag className="h-5 w-5 text-slate-400" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-800">
            {isBn ? "এখনো কোনো অর্ডার আসেনি" : "No orders yet"}
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            {isBn
              ? "কাস্টমার অর্ডার করলেই এখানে সাথে সাথে দেখা যাবে।"
              : "New customer orders will appear here in real time."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {orders.map((order) => (
            <Link
              key={order._id}
              href="/admin/orders"
              className="flex items-center justify-between gap-3 rounded-md border border-slate-100 bg-slate-50/60 p-3 transition hover:border-slate-300 hover:bg-white"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-mono text-sm font-bold text-slate-950">
                    #{order._id.slice(-6).toUpperCase()}
                  </p>
                  <span
                    className={`inline-flex rounded px-2 py-0.5 text-[11px] font-semibold ring-1 ${statusPillClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <p className="mt-1 truncate text-xs text-slate-500">
                  {order.user?.name ?? (isBn ? "গেস্ট কাস্টমার" : "Guest Customer")} •{" "}
                  <span
                    className={
                      order.isPaid
                        ? "font-medium text-emerald-600"
                        : "text-slate-500"
                    }
                  >
                    {order.isPaid
                      ? isBn
                        ? "পেইড"
                        : "Paid"
                      : isBn
                        ? "ক্যাশ অন ডেলিভারি"
                        : "COD / Unpaid"}
                  </span>
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-extrabold text-slate-950">
                  {formatBDT(order.totalPrice)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
