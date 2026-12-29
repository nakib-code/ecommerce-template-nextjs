"use client";

import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";

import { useCallback, useEffect, useState } from "react";
import { Plus, TicketPercent } from "lucide-react";
import { toast } from "sonner";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface CouponRow {
  _id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
}

export default function AdminCouponsPage() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("500");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/coupons", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to load coupons");
      }
      setCoupons(json.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load coupons"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCoupons();
  }, [loadCoupons]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount) || 0,
          maxDiscountAmount: maxDiscountAmount
            ? Number(maxDiscountAmount)
            : undefined,
          usageLimit: usageLimit ? Number(usageLimit) : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to create coupon");
      }
      toast.success(
        isBn
          ? `কুপন "${json.data.code}" তৈরি হয়েছে!`
          : `Coupon "${json.data.code}" created!`
      );
      setCode("");
      await loadCoupons();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create coupon"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Dark Navy Top Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-rose-600 text-white">
            <TicketPercent className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "কুপন ও প্রোমো কোড" : "Coupons & Promo Codes"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "পার্সেন্টেজ বা ফ্ল্যাট ডিসকাউন্ট কুপন তৈরি ও ম্যানেজ করুন।"
                : "Create percentage or flat discount codes with minimum order and usage limits."}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs sm:text-sm">
          <TicketPercent className="h-4 w-4 text-rose-400" />
          <span className="text-slate-300">
            {isBn ? "মোট কুপন" : "Total Coupons"}
          </span>
          <span className="font-bold text-white">{coupons.length}</span>
        </div>
      </div>

      {/* 2-Column Create Form + Live Coupon Ticket Preview */}
      <form onSubmit={handleCreate} className="grid gap-5 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:col-span-8">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              {isBn ? "কুপন কোড *" : "Coupon Code *"}
            </label>
            <input
              type="text"
              required
              placeholder="EID20"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-mono font-bold uppercase outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              {isBn ? "ডিসকাউন্টের ধরণ" : "Discount Type"}
            </label>
            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(
                  e.target.value === "fixed" ? "fixed" : "percentage"
                )
              }
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
            >
              <option value="percentage">
                {isBn ? "পার্সেন্টেজ (%)" : "Percentage (%)"}
              </option>
              <option value="fixed">
                {isBn ? "নির্দিষ্ট টাকা (৳)" : "Fixed Amount (৳)"}
              </option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              {isBn ? "ডিসকাউন্ট পরিমাণ *" : "Discount Value *"}
            </label>
            <input
              type="number"
              required
              min={1}
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              {isBn ? "সর্বনিম্ন অর্ডার (৳)" : "Min Order Amount (৳)"}
            </label>
            <input
              type="number"
              min={0}
              value={minOrderAmount}
              onChange={(e) => setMinOrderAmount(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              {isBn ? "সর্বোচ্চ ছাড় (৳, ঐচ্ছিক)" : "Max Discount Cap (৳, optional)"}
            </label>
            <input
              type="number"
              min={0}
              placeholder="e.g. 500"
              value={maxDiscountAmount}
              onChange={(e) => setMaxDiscountAmount(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              {isBn ? "ব্যবহারের লিমিট (ঐচ্ছিক)" : "Usage Limit (optional)"}
            </label>
            <input
              type="number"
              min={1}
              placeholder={isBn ? "আনলিমিটেড" : "Unlimited"}
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {submitting
                ? isBn
                  ? "তৈরি হচ্ছে..."
                  : "Creating..."
                : isBn
                  ? "কুপন তৈরি করুন"
                  : "Create Coupon"}
            </button>
          </div>
        </div>

        {/* Live Coupon Ticket Preview (4 cols) */}
        <div className="flex flex-col justify-center rounded-lg border border-rose-200 bg-rose-50/40 p-5 lg:col-span-4">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
            {isBn ? "লাইভ কুপন প্রিভিউ" : "Live Coupon Preview"}
          </p>

          <div className="mt-3 rounded-lg border-2 border-dashed border-rose-300 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-lg font-black tracking-wider text-slate-950">
                {code || "EID20"}
              </span>
              <span className="rounded bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
                {discountType === "percentage"
                  ? `${discountValue || 0}% OFF`
                  : `${formatBDT(Number(discountValue) || 0)} OFF`}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {isBn
                ? `সর্বনিম্ন অর্ডার: ${formatBDT(Number(minOrderAmount) || 0)}`
                : `Min order: ${formatBDT(Number(minOrderAmount) || 0)}`}
            </p>
          </div>
        </div>
      </form>

      {/* Coupons List */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b px-5 py-3.5">
          <TicketPercent className="h-4 w-4 text-rose-600" />
          <h2 className="text-sm font-bold text-slate-950 sm:text-base">
            {isBn ? "সব কুপন" : "All Coupons"}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">{isBn ? "কোড" : "Code"}</th>
                <th className="px-5 py-3">{isBn ? "ডিসকাউন্ট" : "Discount"}</th>
                <th className="px-5 py-3">{isBn ? "সর্বনিম্ন অর্ডার" : "Min Order"}</th>
                <th className="px-5 py-3">{isBn ? "ব্যবহার" : "Usage"}</th>
                <th className="px-5 py-3">{isBn ? "স্ট্যাটাস" : "Status"}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-0">
                    <DeliveryTruckLoader compact />
                  </td>
                </tr>
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center">
                    <div className="flex flex-col items-center">
                      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-rose-50 text-rose-600">
                        <TicketPercent className="h-5 w-5" />
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-700">
                        {isBn
                          ? "এখনো কোনো কুপন তৈরি হয়নি।"
                          : "No coupons created yet."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono font-bold text-slate-900">
                      {c.code}
                    </td>
                    <td className="px-5 py-3 text-slate-700">
                      {c.discountType === "percentage"
                        ? `${c.discountValue}%${
                            c.maxDiscountAmount
                              ? ` (max ${formatBDT(c.maxDiscountAmount)})`
                              : ""
                          }`
                        : formatBDT(c.discountValue)}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {formatBDT(c.minOrderAmount)}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {c.usedCount} / {c.usageLimit ?? "∞"}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${
                          c.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {c.isActive
                          ? isBn
                            ? "সক্রিয়"
                            : "Active"
                          : isBn
                            ? "বন্ধ"
                            : "Inactive"}
                      </span>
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
