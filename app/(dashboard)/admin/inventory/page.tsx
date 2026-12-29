"use client";

import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Plus,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface InventorySummary {
  totalProducts: number;
  totalUnits: number;
  outOfStockCount: number;
  lowStockCount: number;
  totalRetailValue: number;
  totalCostValue: number;
}

interface LowStockProduct {
  _id: string;
  title: string;
  sku?: string;
  stock: number;
  lowStockThreshold: number;
  category: string;
}

interface StockMovementRow {
  _id: string;
  productTitle: string;
  variantSku?: string;
  type: string;
  quantityDelta: number;
  previousStock: number;
  newStock: number;
  note?: string;
  createdAt: string;
}

export default function AdminInventoryPage() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [summary, setSummary] = useState<InventorySummary | null>(null);
  const [lowStock, setLowStock] = useState<LowStockProduct[]>([]);
  const [movements, setMovements] = useState<StockMovementRow[]>([]);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inventory", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to load inventory");
      }
      setSummary(json.data.summary);
      setLowStock(json.data.lowStockProducts || []);
      setMovements(json.data.recentMovements || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load inventory"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const handleQuickRestock = async (productId: string, delta: number) => {
    setBusyId(productId);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          type: "restock",
          quantityDelta: delta,
          note: `Quick restock (+${delta}) from Inventory Dashboard`,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Restock failed");
      }
      toast.success(
        isBn ? `+${delta} পিস স্টক যোগ হয়েছে` : `Added +${delta} units to stock`
      );
      await loadInventory();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Restock failed");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Header Banner (Matches Dashboard) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-amber-500 text-white">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "ইনভেন্টরি ও স্টক লেজার" : "Inventory & Stock Ledger"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "লো-স্টক অ্যালার্ট, স্টক ভ্যালুয়েশন এবং স্টক পরিবর্তনের হিস্ট্রি দেখুন।"
                : "Monitor low-stock alerts, inventory valuation, and stock audit history."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/products/create"
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-500 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            {isBn ? "প্রোডাক্ট যোগ করুন" : "Add Product"}
          </Link>
          <button
            type="button"
            onClick={() => void loadInventory()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50 sm:text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            {isBn ? "রিফ্রেশ" : "Refresh"}
          </button>
        </div>
      </div>

      {/* Color-Coded Summary Cards with Icon Badges */}
      {summary && (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="flex items-start justify-between gap-2 rounded-lg border border-indigo-200/80 bg-indigo-50/40 p-4 sm:p-5">
            <div>
              <p className="text-xs font-semibold text-slate-600">
                {isBn ? "মোট স্টক ইউনিট" : "Total Units in Stock"}
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-slate-950">
                {summary.totalUnits.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {summary.totalProducts} {isBn ? "টি প্রোডাক্টে" : "products"}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-white">
              <Boxes className="h-5 w-5" />
            </div>
          </div>

          <div className="flex items-start justify-between gap-2 rounded-lg border border-amber-200/80 bg-amber-50/40 p-4 sm:p-5">
            <div>
              <p className="text-xs font-semibold text-slate-600">
                {isBn ? "লো / স্টক শেষ" : "Low / Out of Stock"}
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-amber-700">
                {summary.lowStockCount}{" "}
                <span className="text-sm font-semibold text-rose-600">
                  ({summary.outOfStockCount} {isBn ? "শেষ" : "out"})
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isBn ? "রিস্টক প্রয়োজন" : "Needs restocking"}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-amber-500 text-white">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>

          <div className="flex items-start justify-between gap-2 rounded-lg border border-blue-200/80 bg-blue-50/40 p-4 sm:p-5">
            <div>
              <p className="text-xs font-semibold text-slate-600">
                {isBn ? "বিক্রয় মূল্য (Retail)" : "Retail Valuation"}
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-slate-950">
                {formatBDT(summary.totalRetailValue)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isBn ? "মোট বিক্রয়মূল্য" : "Selling value"}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>

          <div className="flex items-start justify-between gap-2 rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-4 sm:p-5">
            <div>
              <p className="text-xs font-semibold text-slate-600">
                {isBn ? "ক্রয়মূল্য (Cost)" : "Cost Valuation"}
              </p>
              <p className="mt-1.5 text-2xl font-extrabold text-emerald-700">
                {formatBDT(summary.totalCostValue)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isBn ? "মোট বিনিয়োগ" : "Capital invested"}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-emerald-600 text-white">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
        </div>
      )}

      {/* Low Stock Table */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b px-5 py-3.5">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <h2 className="text-sm font-bold text-slate-950 sm:text-base">
            {isBn ? "লো-স্টক অ্যালার্ট" : "Low Stock Alerts"}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">{isBn ? "প্রোডাক্ট" : "Product"}</th>
                <th className="px-5 py-3">{isBn ? "ক্যাটাগরি" : "Category"}</th>
                <th className="px-5 py-3">{isBn ? "বর্তমান স্টক" : "Current Stock"}</th>
                <th className="px-5 py-3">{isBn ? "লিমিট" : "Threshold"}</th>
                <th className="px-5 py-3 text-right">{isBn ? "অ্যাকশন" : "Quick Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-0">
                    <DeliveryTruckLoader compact />
                  </td>
                </tr>
              ) : lowStock.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center">
                    <div className="flex flex-col items-center">
                      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-700">
                        {isBn
                          ? "সব প্রোডাক্টের স্টক ঠিক আছে!"
                          : "All products have healthy stock!"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                lowStock.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {item.title}
                      {item.sku && (
                        <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                          {item.sku}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{item.category}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${
                          item.stock === 0
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.stock} {isBn ? "বাকি" : "left"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {item.lowStockThreshold}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        disabled={busyId === item._id}
                        onClick={() => void handleQuickRestock(item._id, 10)}
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {isBn ? "+১০ রিস্টক" : "+10 Restock"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Stock Movements */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b px-5 py-3.5">
          <Boxes className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-950 sm:text-base">
            {isBn ? "সাম্প্রতিক স্টক মুভমেন্ট" : "Recent Stock Movements"}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">{isBn ? "প্রোডাক্ট" : "Product"}</th>
                <th className="px-5 py-3">{isBn ? "ধরণ" : "Type"}</th>
                <th className="px-5 py-3">{isBn ? "পরিবর্তন" : "Change"}</th>
                <th className="px-5 py-3">{isBn ? "স্টক" : "Stock"}</th>
                <th className="px-5 py-3">{isBn ? "নোট" : "Note"}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {movements.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center">
                    <div className="flex flex-col items-center">
                      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-50 text-indigo-600">
                        <ClipboardList className="h-5 w-5" />
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-700">
                        {loading
                          ? isBn
                            ? "লোড হচ্ছে..."
                            : "Loading..."
                          : isBn
                            ? "এখনো কোনো স্টক মুভমেন্ট রেকর্ড হয়নি।"
                            : "No stock movements recorded yet."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                movements.map((m) => (
                  <tr key={m._id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {m.productTitle}
                      {m.variantSku && (
                        <span className="ml-2 text-xs text-slate-500">
                          ({m.variantSku})
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 capitalize text-slate-600">
                      {m.type.replace("_", " ")}
                    </td>
                    <td
                      className={`px-5 py-3 font-bold ${
                        m.quantityDelta > 0
                          ? "text-emerald-600"
                          : "text-rose-600"
                      }`}
                    >
                      {m.quantityDelta > 0
                        ? `+${m.quantityDelta}`
                        : m.quantityDelta}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {m.previousStock} → {m.newStock}
                    </td>
                    <td className="px-5 py-3 text-slate-500">
                      {m.note || "—"}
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
