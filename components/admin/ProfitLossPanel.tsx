"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Loader2,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";
import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface PnLSummary {
  deliveredOrdersCount: number;
  deliveredRevenue: number;
  cogs: number;
  damageLoss: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
}

interface ProductProfitRow {
  productId: string;
  title: string;
  soldUnits: number;
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
}

interface ExpenseRow {
  _id: string;
  title: string;
  category: "ads" | "packaging" | "return_loss" | "other";
  amount: number;
  date: string;
  note?: string;
}

export default function ProfitLossPanel() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [range, setRange] = useState<"today" | "7d" | "30d" | "all">("30d");
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<PnLSummary | null>(null);
  const [breakdown, setBreakdown] = useState<ProductProfitRow[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);

  const [expTitle, setExpTitle] = useState("");
  const [expCategory, setExpCategory] = useState<
    "ads" | "packaging" | "return_loss" | "other"
  >("ads");
  const [expAmount, setExpAmount] = useState("");
  const [adding, setAdding] = useState(false);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/profit-loss?range=${range}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error();
      setSummary(json.data.summary);
      setBreakdown(json.data.productBreakdown || []);
      setExpenses(json.data.expenses || []);
    } catch {
      toast.error(
        isBn ? "লাভ-লস রিপোর্ট লোড করা যায়নি" : "Failed to load P&L report"
      );
    } finally {
      setLoading(false);
    }
  }, [range, isBn]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(expAmount);
    if (!expTitle.trim() || !Number.isFinite(amount) || amount <= 0) return;

    setAdding(true);
    try {
      const res = await fetch("/api/admin/profit-loss", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: expTitle.trim(),
          category: expCategory,
          amount,
        }),
      });
      if (!res.ok) throw new Error();
      setExpTitle("");
      setExpAmount("");
      toast.success(isBn ? "খরচ যুক্ত হয়েছে" : "Expense recorded");
      await loadReport();
    } catch {
      toast.error(isBn ? "খরচ সেভ করা যায়নি" : "Failed to add expense");
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/profit-loss?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error();
      toast.success(isBn ? "খরচ মুছে ফেলা হয়েছে" : "Expense deleted");
      await loadReport();
    } catch {
      toast.error(isBn ? "মুছে ফেলা যায়নি" : "Failed to delete");
    }
  };

  const catLabel = (c: ExpenseRow["category"]) => {
    if (c === "ads") return isBn ? "ফেসবুক/মার্কেটিং অ্যাড" : "Ads";
    if (c === "packaging") return isBn ? "প্যাকেজিং" : "Packaging";
    if (c === "return_loss") return isBn ? "রিটার্ন চার্জ" : "Return Loss";
    return isBn ? "অন্যান্য" : "Other";
  };

  return (
    <div className="space-y-5">
      {/* Range Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3.5">
        <p className="text-sm font-extrabold text-[#0F172A]">
          {isBn
            ? "আসল লাভ-লস হিসাব (Delivered অর্ডার অনুযায়ী)"
            : "Real Profit & Loss (Delivered Orders)"}
        </p>
        <div className="flex items-center gap-1.5">
          {(
            [
              { k: "today", bn: "আজ", en: "Today" },
              { k: "7d", bn: "৭ দিন", en: "7 Days" },
              { k: "30d", bn: "৩০ দিন", en: "30 Days" },
              { k: "all", bn: "সব সময়", en: "All Time" },
            ] as const
          ).map((r) => (
            <button
              key={r.k}
              type="button"
              onClick={() => setRange(r.k)}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                range === r.k
                  ? "bg-[#0F172A] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {isBn ? r.bn : r.en}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white">
          <DeliveryTruckLoader compact />
        </div>
      ) : (
        <>
          {/* 6 P&L Cards */}
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-3 xl:grid-cols-6">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-semibold text-slate-500">
                {isBn ? "মোট বিক্রি (Delivered)" : "Delivered Sales"}
              </p>
              <p className="mt-1.5 text-lg font-black text-[#0F172A]">
                {formatBDT(summary?.deliveredRevenue ?? 0)}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                {summary?.deliveredOrdersCount ?? 0}{" "}
                {isBn ? "টি অর্ডার" : "orders"}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-semibold text-slate-500">
                {isBn ? "পণ্যের কেনা খরচ (COGS)" : "Product Cost (COGS)"}
              </p>
              <p className="mt-1.5 text-lg font-black text-slate-700">
                {formatBDT(summary?.cogs ?? 0)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-semibold text-slate-500">
                {isBn ? "ড্যামেজ লস" : "Damage Loss"}
              </p>
              <p className="mt-1.5 text-lg font-black text-rose-600">
                {formatBDT(summary?.damageLoss ?? 0)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-semibold text-slate-500">
                {isBn ? "অ্যাড ও অন্যান্য খরচ" : "Ads & Expenses"}
              </p>
              <p className="mt-1.5 text-lg font-black text-amber-700">
                {formatBDT(summary?.totalExpenses ?? 0)}
              </p>
            </div>

            <div
              className={`rounded-lg border p-4 ${
                (summary?.netProfit ?? 0) >= 0
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-rose-200 bg-rose-50/50"
              }`}
            >
              <p className="text-[11px] font-bold text-slate-600">
                {isBn ? "আসল নিট লাভ" : "Real Net Profit"}
              </p>
              <p
                className={`mt-1.5 flex items-center gap-1 text-lg font-black ${
                  (summary?.netProfit ?? 0) >= 0
                    ? "text-emerald-700"
                    : "text-rose-700"
                }`}
              >
                {(summary?.netProfit ?? 0) >= 0 ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                {formatBDT(summary?.netProfit ?? 0)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-semibold text-slate-500">
                {isBn ? "প্রফিট মার্জিন" : "Profit Margin"}
              </p>
              <p className="mt-1.5 text-lg font-black text-[#0F172A]">
                {summary?.profitMargin ?? 0}%
              </p>
            </div>
          </div>

          {/* 2-Column: Product Profit Breakdown + Expense Tracker */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Product-Wise Profit Breakdown */}
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white lg:col-span-7">
              <div className="border-b px-4 py-3">
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  {isBn
                    ? "প্রোডাক্ট অনুযায়ী লাভ-লস"
                    : "Profit by Product"}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">{isBn ? "প্রোডাক্ট" : "Product"}</th>
                      <th className="px-4 py-2.5">{isBn ? "বিক্রি" : "Sold"}</th>
                      <th className="px-4 py-2.5">{isBn ? "আয়" : "Sales"}</th>
                      <th className="px-4 py-2.5">{isBn ? "কেনা" : "Cost"}</th>
                      <th className="px-4 py-2.5 text-right">{isBn ? "লাভ" : "Profit"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {breakdown.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-8 text-center text-xs text-slate-500"
                        >
                          {isBn
                            ? "এই সময়ের মধ্যে কোনো Delivered অর্ডার নেই।"
                            : "No delivered orders in this period."}
                        </td>
                      </tr>
                    ) : (
                      breakdown.map((row) => (
                        <tr key={row.productId} className="hover:bg-slate-50">
                          <td className="px-4 py-2.5 font-semibold text-[#0F172A]">
                            {row.title}
                          </td>
                          <td className="px-4 py-2.5 text-slate-600">
                            {row.soldUnits}
                          </td>
                          <td className="px-4 py-2.5 font-medium">
                            {formatBDT(row.revenue)}
                          </td>
                          <td className="px-4 py-2.5 text-slate-500">
                            {formatBDT(row.cost)}
                          </td>
                          <td
                            className={`px-4 py-2.5 text-right font-black ${
                              row.profit >= 0
                                ? "text-emerald-700"
                                : "text-rose-600"
                            }`}
                          >
                            {formatBDT(row.profit)} ({row.margin}%)
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Expense Tracker */}
            <div className="rounded-lg border border-slate-200 bg-white p-4 lg:col-span-5">
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                {isBn
                  ? "খরচ যোগ করুন (Ads / প্যাকেজিং / রিটার্ন)"
                  : "Add Expense (Ads / Packaging / Returns)"}
              </h3>

              <form onSubmit={handleAddExpense} className="mt-3 space-y-2.5">
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder={
                    isBn
                      ? "খরচের বিবরণ (যেমন: আজকের Facebook বুস্ট)"
                      : "Expense title (e.g. Facebook Ads)"
                  }
                  className="h-9 w-full rounded-md border border-slate-200 px-3 text-xs outline-none focus:border-[#0F172A]"
                />

                <div className="flex gap-2">
                  <select
                    value={expCategory}
                    onChange={(e) =>
                      setExpCategory(
                        e.target.value as ExpenseRow["category"]
                      )
                    }
                    className="h-9 flex-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs outline-none focus:border-[#0F172A]"
                  >
                    <option value="ads">
                      {isBn ? "ফেসবুক/মার্কেটিং অ্যাড" : "Ads"}
                    </option>
                    <option value="packaging">
                      {isBn ? "প্যাকেজিং" : "Packaging"}
                    </option>
                    <option value="return_loss">
                      {isBn ? "কুরিয়ার রিটার্ন লস" : "Return Loss"}
                    </option>
                    <option value="other">{isBn ? "অন্যান্য" : "Other"}</option>
                  </select>

                  <input
                    type="number"
                    min={1}
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    placeholder={isBn ? "টাকা (৳)" : "Amount"}
                    className="h-9 w-28 rounded-md border border-slate-200 px-2.5 text-xs outline-none focus:border-[#0F172A]"
                  />

                  <button
                    type="submit"
                    disabled={adding}
                    className="inline-flex h-9 shrink-0 items-center gap-1 rounded-md bg-[#0F172A] px-3 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {adding ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    {isBn ? "যোগ" : "Add"}
                  </button>
                </div>
              </form>

              {/* Expense List */}
              <div className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-100">
                {expenses.length === 0 ? (
                  <p className="px-3 py-5 text-center text-xs text-slate-500">
                    {isBn
                      ? "এই সময়ে কোনো অতিরিক্ত খরচ যুক্ত করা হয়নি।"
                      : "No expenses recorded for this period."}
                  </p>
                ) : (
                  expenses.map((exp) => (
                    <div
                      key={exp._id}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#0F172A]">
                          {exp.title}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {catLabel(exp.category)} ·{" "}
                          {new Date(exp.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-bold text-rose-600">
                          -{formatBDT(exp.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteExpense(exp._id)}
                          aria-label="Delete expense"
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
