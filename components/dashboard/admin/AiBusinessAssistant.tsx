"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  PhoneMissed,
  Truck,
  XCircle,
} from "lucide-react";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";
import type { OrderStatusCounts } from "@/types/dashboard.types";

interface Props {
  todayOrders: number;
  todayRevenue: number;
  abandonedCount: number;
  lowStockCount: number;
  statusCounts: OrderStatusCounts;
}

export default function AiBusinessAssistant({
  todayOrders,
  todayRevenue,
  abandonedCount,
  lowStockCount,
  statusCounts,
}: Props) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const pendingCount = statusCounts.Pending;
  const processingCount = statusCounts.Processing;
  const deliveredCount = statusCounts.Delivered;
  const cancelledCount = statusCounts.Cancelled;

  const actionItems = [
    {
      show: pendingCount > 0,
      tone: "border-amber-200 bg-amber-50 text-amber-950",
      iconBg: "bg-amber-600 text-white",
      icon: Clock,
      text: isBn
        ? `${pendingCount}টি অর্ডার এখনো পেন্ডিং (বাকি) আছে — কনফার্ম করে প্রসেসিংয়ে পাঠান।`
        : `${pendingCount} orders are still Pending — confirm and move them to Processing.`,
      cta: isBn ? "পেন্ডিং দেখুন" : "View Pending",
      href: "/admin/orders",
    },
    {
      show: processingCount > 0,
      tone: "border-blue-200 bg-blue-50 text-blue-950",
      iconBg: "bg-blue-600 text-white",
      icon: Truck,
      text: isBn
        ? `${processingCount}টি অর্ডার প্রসেসিং অবস্থায় আছে — প্যাকিং ও কুরিয়ার বুকিং রেডি করুন।`
        : `${processingCount} orders are in Processing — pack and dispatch via courier.`,
      cta: isBn ? "কুরিয়ারে পাঠান" : "Dispatch Now",
      href: "/admin/orders",
    },
    {
      show: abandonedCount > 0,
      tone: "border-orange-200 bg-orange-50 text-orange-950",
      iconBg: "bg-orange-600 text-white",
      icon: PhoneMissed,
      text: isBn
        ? `${abandonedCount} জন কাস্টমার চেকআউটে ফোন নম্বর দিয়ে অর্ডার না করে চলে গেছেন — কল করে সেল কনফার্ম করুন।`
        : `${abandonedCount} customers left incomplete checkouts — call to recover sales.`,
      cta: isBn ? "ফলো-আপ করুন" : "Follow Up",
      href: "/admin/abandoned",
    },
    {
      show: lowStockCount > 0,
      tone: "border-rose-200 bg-rose-50 text-rose-950",
      iconBg: "bg-rose-600 text-white",
      icon: AlertTriangle,
      text: isBn
        ? `${lowStockCount}টি প্রোডাক্টের স্টক প্রায় শেষ — দ্রুত রিস্টক করুন।`
        : `${lowStockCount} products are running low on stock — restock soon.`,
      cta: isBn ? "স্টক আপডেট" : "Restock",
      href: "/admin/inventory",
    },
  ].filter((item) => item.show);

  const pipelineCards = [
    {
      label: isBn ? "পেন্ডিং (বাকি আছে)" : "Pending",
      count: pendingCount,
      icon: Clock,
      cardClass: "border-amber-200 bg-amber-50/70 text-amber-950",
      iconClass: "bg-amber-600 text-white",
    },
    {
      label: isBn ? "প্রসেসিং চলছে" : "Processing",
      count: processingCount,
      icon: Truck,
      cardClass: "border-blue-200 bg-blue-50/70 text-blue-950",
      iconClass: "bg-blue-600 text-white",
    },
    {
      label: isBn ? "ডেলিভার্ড (কমপ্লিট)" : "Delivered",
      count: deliveredCount,
      icon: CheckCircle2,
      cardClass: "border-emerald-200 bg-emerald-50/70 text-emerald-950",
      iconClass: "bg-emerald-600 text-white",
    },
    {
      label: isBn ? "ক্যান্সেলড" : "Cancelled",
      count: cancelledCount,
      icon: XCircle,
      cardClass: "border-rose-200 bg-rose-50/70 text-rose-950",
      iconClass: "bg-rose-600 text-white",
    },
  ];

  return (
    <div className="space-y-5 lg:col-span-2">
      {/* Daily Store Operations Summary */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-600 text-white">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-950">
                {isBn ? "দৈনিক অর্ডার ও কাজের তালিকা" : "Daily Order Summary"}
              </h2>
              <p className="text-xs text-slate-600">
                {isBn ? "আজকের অর্ডার:" : "Today's Orders:"}{" "}
                <span className="font-bold text-slate-950">
                  {todayOrders}
                  {isBn ? "টি" : ""}
                </span>{" "}
                • {isBn ? "আজকের সেল:" : "Today's Sales:"}{" "}
                <span className="font-bold text-emerald-700">
                  {formatBDT(todayRevenue)}
                </span>
              </p>
            </div>
          </div>

          <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
            {isBn ? "আজকের আপডেট" : "Today"}
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          {actionItems.length === 0 ? (
            <div className="flex items-center gap-3 rounded-md border border-emerald-200 bg-emerald-50/70 p-3.5 text-emerald-950">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <p className="text-xs font-medium sm:text-sm">
                {isBn
                  ? "সবকিছু ঠিকঠাক আছে! কোনো পেন্ডিং অর্ডার বা লো-স্টক অ্যালার্ট বাকি নেই।"
                  : "All caught up! No pending orders or low-stock alerts right now."}
              </p>
            </div>
          ) : (
            actionItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.text}
                  className={`flex flex-col justify-between gap-3 rounded-md border p-3.5 sm:flex-row sm:items-center ${item.tone}`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${item.iconBg}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-semibold leading-5 sm:text-sm">
                      {item.text}
                    </p>
                  </div>

                  <Link
                    href={item.href}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-md bg-slate-950 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-slate-800"
                  >
                    {item.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Color-Coded Order Status Pipeline */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {pipelineCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href="/admin/orders"
              className={`rounded-lg border p-4 transition hover:shadow-sm ${card.cardClass}`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-md ${card.iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-2xl font-extrabold tabular-nums">
                  {card.count}
                </span>
              </div>
              <p className="mt-2.5 text-xs font-bold">{card.label}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
