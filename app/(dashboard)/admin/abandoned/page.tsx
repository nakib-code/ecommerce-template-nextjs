"use client";

import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";

import { useCallback, useEffect, useState } from "react";
import {
  PhoneCall,
  PhoneMissed,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface AbandonedRow {
  _id: string;
  phone: string;
  name?: string;
  city?: string;
  subtotal: number;
  status: string;
  items: Array<{ title: string; quantity: number; price: number }>;
  updatedAt: string;
}

export default function AdminAbandonedCheckoutsPage() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [records, setRecords] = useState<AbandonedRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout/abandoned", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to load incomplete orders");
      }
      setRecords(json.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load incomplete orders"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const potentialRevenue = records.reduce(
    (sum, r) => sum + (Number(r.subtotal) || 0),
    0
  );
  const openCount = records.filter((r) => r.status === "open").length;

  return (
    <div className="space-y-5">
      {/* Dark Navy Top Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-orange-500 text-white">
            <PhoneMissed className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "অসম্পূর্ণ অর্ডার" : "Incomplete Orders"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "যেসব কাস্টমার চেকআউটে ফোন নম্বর দিয়ে অর্ডার না করে চলে গেছেন, তাদের কল করে সেল কনফার্ম করুন।"
                : "Customers who entered their phone number at checkout but did not complete the order."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadRecords()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50 sm:text-sm"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {isBn ? "রিফ্রেশ" : "Refresh"}
        </button>
      </div>

      {/* 3 Color-Coded KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="flex items-start justify-between gap-2 rounded-lg border border-orange-200/80 bg-orange-50/40 p-4 sm:p-5">
          <div>
            <p className="text-xs font-semibold text-slate-600">
              {isBn ? "মোট অসম্পূর্ণ অর্ডার" : "Total Incomplete"}
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-950">
              {records.length}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-orange-500 text-white">
            <PhoneMissed className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-start justify-between gap-2 rounded-lg border border-amber-200/80 bg-amber-50/40 p-4 sm:p-5">
          <div>
            <p className="text-xs font-semibold text-slate-600">
              {isBn ? "কল বাকি আছে" : "Pending Follow-up"}
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-amber-700">
              {openCount}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-amber-500 text-white">
            <PhoneCall className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-start justify-between gap-2 rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-4 sm:p-5">
          <div>
            <p className="text-xs font-semibold text-slate-600">
              {isBn ? "সম্ভাব্য বিক্রয়মূল্য" : "Recoverable Value"}
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-emerald-700">
              {formatBDT(potentialRevenue)}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-600 text-white">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Follow-up Queue Table */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b px-5 py-3.5">
          <ShoppingBag className="h-4 w-4 text-orange-600" />
          <h2 className="text-sm font-bold text-slate-950 sm:text-base">
            {isBn ? "ফলো-আপ তালিকা" : "Follow-up Queue"} ({records.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">{isBn ? "কাস্টমার" : "Customer"}</th>
                <th className="px-5 py-3">{isBn ? "প্রোডাক্ট" : "Items"}</th>
                <th className="px-5 py-3">{isBn ? "মোট" : "Subtotal"}</th>
                <th className="px-5 py-3">{isBn ? "স্ট্যাটাস" : "Status"}</th>
                <th className="px-5 py-3 text-right">{isBn ? "অ্যাকশন" : "Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-0">
                    <DeliveryTruckLoader compact />
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-md bg-orange-50 text-orange-600">
                        <PhoneMissed className="h-5 w-5" />
                      </div>
                      <p className="mt-2.5 text-sm font-semibold text-slate-800">
                        {isBn
                          ? "এখনো কোনো অসম্পূর্ণ অর্ডার জমা হয়নি।"
                          : "No incomplete checkouts captured yet."}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {isBn
                          ? "কেউ চেকআউটে ফোন নম্বর দিয়ে চলে গেলে এখানে অটোমেটিক দেখা যাবে।"
                          : "When shoppers enter their phone at checkout and leave, they will appear here."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-slate-900">
                        {r.name || (isBn ? "গেস্ট কাস্টমার" : "Guest Customer")}
                      </p>
                      <p className="text-xs text-slate-500">
                        {r.phone}
                        {r.city ? ` • ${r.city}` : ""}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {r.items
                        .map((i) => `${i.title} ×${i.quantity}`)
                        .join(", ")}
                    </td>
                    <td className="px-5 py-3 font-bold text-slate-900">
                      {formatBDT(r.subtotal)}
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold capitalize text-amber-800">
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <a
                        href={`tel:${r.phone}`}
                        className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        {isBn ? "কল করুন" : "Call"}
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
