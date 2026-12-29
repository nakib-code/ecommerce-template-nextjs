"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Download,
  Flame,
  MessageCircle,
  Minus,
  PackageX,
  Plus,
  RefreshCw,
  Search,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";
import ProfitLossPanel from "@/components/admin/ProfitLossPanel";
import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface InventorySummary {
  totalProducts: number;
  totalUnits: number;
  outOfStockCount: number;
  lowStockCount: number;
  fastMovingCount: number;
  deadStockCount: number;
  totalRetailValue: number;
  totalCostValue: number;
  potentialProfit: number;
}

interface InventoryProduct {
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

type InventoryTab = "all" | "low" | "fast" | "dead" | "ledger" | "pnl";

export default function AdminInventoryPage() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [summary, setSummary] = useState<InventorySummary | null>(null);
  const [allProducts, setAllProducts] = useState<InventoryProduct[]>([]);
  const [movements, setMovements] = useState<StockMovementRow[]>([]);
  const [activeTab, setActiveTab] = useState<InventoryTab>("all");
  const [search, setSearch] = useState("");

  // Quick supplier modal state
  const [supplierModal, setSupplierModal] = useState<InventoryProduct | null>(
    null
  );
  const [supplierName, setSupplierName] = useState("");
  const [supplierPhone, setSupplierPhone] = useState("");
  const [costPriceInput, setCostPriceInput] = useState("");
  const [savingSupplier, setSavingSupplier] = useState(false);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/inventory", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to load inventory");
      }
      setSummary(json.data.summary);
      setAllProducts(json.data.allProducts || []);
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

  const handleStockAdjust = async (
    productId: string,
    delta: number,
    type: "restock" | "adjustment" | "damage" = "restock",
    note?: string
  ) => {
    setBusyId(productId);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          type,
          quantityDelta: delta,
          note:
            note ||
            (type === "damage"
              ? `Damaged / lost (${delta})`
              : `Quick update (${delta > 0 ? `+${delta}` : delta})`),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Stock update failed");
      }
      toast.success(
        type === "damage"
          ? isBn
            ? "ড্যামেজ/লস রেকর্ড হয়েছে"
            : "Damage recorded"
          : isBn
            ? `স্টক আপডেট হয়েছে (${delta > 0 ? `+${delta}` : delta})`
            : `Stock updated (${delta > 0 ? `+${delta}` : delta})`
      );
      await loadInventory();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Stock update failed"
      );
    } finally {
      setBusyId(null);
    }
  };

  const openSupplierModal = (item: InventoryProduct) => {
    setSupplierModal(item);
    setSupplierName(item.supplierName || "");
    setSupplierPhone(item.supplierPhone || "");
    setCostPriceInput(String(item.costPrice || 0));
  };

  const handleSaveSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierModal) return;
    setSavingSupplier(true);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: supplierModal._id,
          supplierName,
          supplierPhone,
          costPrice: Number(costPriceInput) || 0,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success(isBn ? "সাপ্লায়ার ও কেনা দাম সেভ হয়েছে" : "Saved!");
      setSupplierModal(null);
      await loadInventory();
    } catch {
      toast.error(isBn ? "সেভ করা যায়নি" : "Failed to save");
    } finally {
      setSavingSupplier(false);
    }
  };

  const handleExportCsv = () => {
    if (allProducts.length === 0) return;
    const headers = [
      "Title",
      "SKU",
      "Category",
      "Stock",
      "Cost Price",
      "Selling Price",
      "Sold (30d)",
      "Supplier",
      "Supplier Phone",
    ];
    const rows = allProducts.map((p) => [
      `"${p.title.replace(/"/g, '""')}"`,
      p.sku || "",
      `"${p.category.replace(/"/g, '""')}"`,
      p.stock,
      p.costPrice,
      p.price,
      p.soldLast30Days,
      `"${(p.supplierName || "").replace(/"/g, '""')}"`,
      p.supplierPhone || "",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inventory-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(isBn ? "CSV রিপোর্ট ডাউনলোড হয়েছে" : "CSV exported");
  };

  const visibleProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (activeTab === "low" && !p.isLowStock) return false;
      if (activeTab === "fast" && !p.isFastMoving) return false;
      if (activeTab === "dead" && !p.isDeadStock) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !(p.sku || "").toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allProducts, activeTab, search]);

  return (
    <div className="space-y-5">
      {/* Top Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-amber-500 text-white">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "ইনভেন্টরি ও স্টক ম্যানেজমেন্ট" : "Inventory Management"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "ইনলাইন স্টক এডিট, ভ্যালুয়েশন, ড্যামেজ ট্র্যাকিং, সাপ্লায়ার WhatsApp ও CSV রিপোর্ট।"
                : "Inline stock control, valuation, damage tracking, supplier WhatsApp & CSV export."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={allProducts.length === 0}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" />
            {isBn ? "CSV ডাউনলোড" : "Export CSV"}
          </button>

          <Link
            href="/admin/products/create"
            className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3.5 py-2 text-xs font-bold text-[#0F172A] transition hover:bg-amber-400"
          >
            <Plus className="h-4 w-4" />
            {isBn ? "নতুন প্রোডাক্ট" : "Add Product"}
          </Link>

          <button
            type="button"
            onClick={() => void loadInventory()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            {isBn ? "রিফ্রেশ" : "Refresh"}
          </button>
        </div>
      </div>

      {/* 4 Valuation & Profit Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {isBn ? "মোট স্টক ইউনিট" : "Total Stock Units"}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-sky-50 text-sky-600">
              <Boxes className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-black text-[#0F172A]">
            {summary?.totalUnits ?? "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {summary?.totalProducts ?? 0} {isBn ? "টি প্রোডাক্ট" : "products"} ·{" "}
            <span className="font-bold text-rose-600">
              {summary?.lowStockCount ?? 0} {isBn ? "লো-স্টক" : "low"}
            </span>
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {isBn ? "স্টক মূল্য (কেনা দামে)" : "Stock Cost Value"}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-50 text-amber-600">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-black text-[#0F172A]">
            {summary ? formatBDT(summary.totalCostValue) : "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {isBn ? "গোডাউনে বিনিয়োগকৃত টাকা" : "Capital in inventory"}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {isBn ? "সম্ভাব্য বিক্রয় মূল্য" : "Retail Stock Value"}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-50 text-indigo-600">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-black text-[#0F172A]">
            {summary ? formatBDT(summary.totalRetailValue) : "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {isBn ? "সব বিক্রি হলে মোট আয়" : "Projected total sales"}
          </p>
        </div>

        <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">
              {isBn ? "সম্ভাব্য নিট লাভ" : "Potential Profit"}
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-black text-emerald-700">
            {summary ? formatBDT(summary.potentialProfit) : "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-700/80">
            {isBn ? "কেনা দাম বাদে আনুমানিক লাভ" : "Estimated gross profit"}
          </p>
        </div>
      </div>

      {/* Tabs + Search Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            {
              key: "all" as const,
              label: isBn
                ? `সব (${summary?.totalProducts ?? 0})`
                : `All (${summary?.totalProducts ?? 0})`,
            },
            {
              key: "low" as const,
              label: isBn
                ? `লো-স্টক (${summary?.lowStockCount ?? 0})`
                : `Low Stock (${summary?.lowStockCount ?? 0})`,
            },
            {
              key: "fast" as const,
              label: isBn
                ? `ফাস্ট-মুভিং (${summary?.fastMovingCount ?? 0})`
                : `Fast Moving (${summary?.fastMovingCount ?? 0})`,
            },
            {
              key: "dead" as const,
              label: isBn
                ? `ডেড-স্টক (${summary?.deadStockCount ?? 0})`
                : `Dead Stock (${summary?.deadStockCount ?? 0})`,
            },
            {
              key: "ledger" as const,
              label: isBn ? "স্টক লগ" : "Stock Ledger",
            },
            {
              key: "pnl" as const,
              label: isBn ? "লাভ-লস (P&L)" : "Profit & Loss",
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                activeTab === tab.key
                  ? "bg-[#0F172A] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab !== "ledger" && activeTab !== "pnl" && (
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isBn ? "নাম বা SKU দিয়ে খুঁজুন..." : "Search title or SKU..."
              }
              className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs outline-none focus:border-[#0F172A] focus:bg-white"
            />
          </div>
        )}
      </div>

      {/* Main Content: Products Table OR Stock Ledger OR Profit & Loss */}
      {activeTab === "pnl" ? (
        <ProfitLossPanel />
      ) : loading ? (
        <div className="rounded-lg border border-slate-200 bg-white">
          <DeliveryTruckLoader compact />
        </div>
      ) : activeTab === "ledger" ? (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center gap-2 border-b px-5 py-3.5">
            <ClipboardList className="h-4 w-4 text-slate-600" />
            <h2 className="text-sm font-bold text-[#0F172A]">
              {isBn ? "সাম্প্রতিক স্টক মুভমেন্ট লগ" : "Recent Stock Movements"}
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">{isBn ? "প্রোডাক্ট" : "Product"}</th>
                  <th className="px-4 py-3">{isBn ? "ধরন" : "Type"}</th>
                  <th className="px-4 py-3">{isBn ? "পরিবর্তন" : "Change"}</th>
                  <th className="px-4 py-3">{isBn ? "আগে → পরে" : "Stock"}</th>
                  <th className="px-4 py-3">{isBn ? "নোট" : "Note"}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {movements.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-xs text-slate-500"
                    >
                      {isBn
                        ? "এখনো কোনো স্টক মুভমেন্ট রেকর্ড নেই।"
                        : "No stock movements recorded yet."}
                    </td>
                  </tr>
                ) : (
                  movements.map((m) => (
                    <tr key={m._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-[#0F172A]">
                        {m.productTitle}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            m.type === "damage"
                              ? "bg-rose-100 text-rose-700"
                              : m.type === "restock"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {m.type}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-3 font-bold ${
                          m.quantityDelta > 0
                            ? "text-emerald-600"
                            : "text-rose-600"
                        }`}
                      >
                        {m.quantityDelta > 0
                          ? `+${m.quantityDelta}`
                          : m.quantityDelta}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {m.previousStock} → <strong>{m.newStock}</strong>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {m.note || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">{isBn ? "প্রোডাক্ট" : "Product"}</th>
                  <th className="px-4 py-3">{isBn ? "কেনা / বিক্রয়" : "Cost / Price"}</th>
                  <th className="px-4 py-3">{isBn ? "৩০ দিনে বিক্রি" : "Sold (30d)"}</th>
                  <th className="px-4 py-3">{isBn ? "ইনলাইন স্টক কন্ট্রোল" : "Inline Stock"}</th>
                  <th className="px-4 py-3 text-right">
                    {isBn ? "ড্যামেজ ও সাপ্লায়ার" : "Damage & Supplier"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visibleProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-xs text-slate-500"
                    >
                      {isBn
                        ? "এই ফিল্টারে কোনো প্রোডাক্ট পাওয়া যায়নি।"
                        : "No products match this filter."}
                    </td>
                  </tr>
                ) : (
                  visibleProducts.map((item) => {
                    const cleanSupplierPhone = item.supplierPhone.replace(
                      /[^\d]/g,
                      ""
                    );
                    const waText = encodeURIComponent(
                      isBn
                        ? `আসসালামু আলাইকুম, "${item.title}" ${item.sku ? `(${item.sku}) ` : ""}স্টক কম আছে (বর্তমান: ${item.stock} পিস)। নতুন স্টক অর্ডার দিতে চাই।`
                        : `Hello, stock for "${item.title}" ${item.sku ? `(${item.sku}) ` : ""}is low (current: ${item.stock}). Need to restock.`
                    );
                    const waHref = cleanSupplierPhone
                      ? `https://wa.me/${cleanSupplierPhone}?text=${waText}`
                      : `https://wa.me/?text=${waText}`;

                    return (
                      <tr key={item._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <p className="font-bold text-[#0F172A]">
                            {item.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600">
                              {item.category}
                            </span>
                            {item.sku && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">
                                {item.sku}
                              </span>
                            )}
                            {item.isLowStock && (
                              <span className="inline-flex items-center gap-0.5 rounded bg-rose-100 px-1.5 py-0.5 font-bold text-rose-700">
                                <AlertTriangle className="h-2.5 w-2.5" />
                                {isBn ? "লো-স্টক" : "Low"}
                              </span>
                            )}
                            {item.isFastMoving && (
                              <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 font-bold text-amber-800">
                                <Flame className="h-2.5 w-2.5" />
                                {isBn ? "ফাস্ট" : "Fast"}
                              </span>
                            )}
                            {item.isDeadStock && (
                              <span className="rounded bg-slate-200 px-1.5 py-0.5 font-bold text-slate-600">
                                {isBn ? "ডেড-স্টক" : "Dead"}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="font-bold text-[#0F172A]">
                            {formatBDT(item.price)}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {isBn ? "কেনা:" : "Cost:"} {formatBDT(item.costPrice)}
                          </p>
                        </td>

                        <td className="px-4 py-3 font-bold text-slate-700">
                          {item.soldLast30Days} {isBn ? "পিস" : "pcs"}
                        </td>

                        {/* Inline Quick Stock Edit (-1 | stock | +1 | +10) */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busyId === item._id || item.stock <= 0}
                              onClick={() =>
                                handleStockAdjust(item._id, -1, "adjustment")
                              }
                              className="flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                              aria-label="Decrease stock"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>

                            <span
                              className={`min-w-9 text-center text-sm font-black ${
                                item.stock === 0
                                  ? "text-rose-600"
                                  : item.isLowStock
                                    ? "text-amber-600"
                                    : "text-[#0F172A]"
                              }`}
                            >
                              {item.stock}
                            </span>

                            <button
                              type="button"
                              disabled={busyId === item._id}
                              onClick={() =>
                                handleStockAdjust(item._id, 1, "restock")
                              }
                              className="flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                              aria-label="Increase stock"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              disabled={busyId === item._id}
                              onClick={() =>
                                handleStockAdjust(item._id, 10, "restock")
                              }
                              className="h-7 rounded bg-[#0F172A] px-2 text-[11px] font-bold text-white hover:bg-slate-800 disabled:opacity-40"
                            >
                              +10
                            </button>
                          </div>
                        </td>

                        {/* Damage (-1) + Supplier + WhatsApp Restock */}
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busyId === item._id || item.stock <= 0}
                              onClick={() =>
                                handleStockAdjust(item._id, -1, "damage")
                              }
                              title={
                                isBn ? "ড্যামেজ/লস (-1)" : "Record Damage (-1)"
                              }
                              className="inline-flex h-7 items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 text-[11px] font-bold text-rose-700 transition hover:bg-rose-600 hover:text-white disabled:opacity-40"
                            >
                              <PackageX className="h-3 w-3" />
                              {isBn ? "ড্যামেজ" : "Damage"}
                            </button>

                            <button
                              type="button"
                              onClick={() => openSupplierModal(item)}
                              className="h-7 rounded border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 hover:border-[#0F172A]"
                            >
                              {item.supplierName ||
                                (isBn ? "সাপ্লায়ার" : "Supplier")}
                            </button>

                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={
                                isBn
                                  ? "সাপ্লায়ারকে WhatsApp রিস্টক মেসেজ"
                                  : "WhatsApp Supplier Restock"
                              }
                              className="inline-flex h-7 items-center gap-1 rounded bg-emerald-600 px-2 text-[11px] font-bold text-white hover:bg-emerald-700"
                            >
                              <MessageCircle className="h-3 w-3" />
                              WA
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Supplier & Cost Price Quick Edit Modal */}
      {supplierModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setSupplierModal(null)}
        >
          <form
            onSubmit={handleSaveSupplier}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xl"
          >
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A]">
                {isBn ? "সাপ্লায়ার ও কেনা দাম সেট করুন" : "Supplier & Cost Price"}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {supplierModal.title}
              </p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isBn ? "কেনা দাম (৳)" : "Cost Price (BDT)"}
              </label>
              <input
                type="number"
                min={0}
                value={costPriceInput}
                onChange={(e) => setCostPriceInput(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isBn ? "সাপ্লায়ার / হোলসেলার নাম" : "Supplier Name"}
              </label>
              <input
                type="text"
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                placeholder={isBn ? "যেমন: ইসলামপুর ফ্যাশন হাউস" : "Supplier name"}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isBn ? "সাপ্লায়ার WhatsApp নম্বর" : "Supplier WhatsApp Number"}
              </label>
              <input
                type="tel"
                value={supplierPhone}
                onChange={(e) => setSupplierPhone(e.target.value)}
                placeholder="88017XXXXXXXX"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSupplierModal(null)}
                className="h-9 rounded-lg border border-slate-200 px-4 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                {isBn ? "বাতিল" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={savingSupplier}
                className="h-9 rounded-lg bg-[#0F172A] px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {savingSupplier
                  ? isBn
                    ? "সেভ হচ্ছে..."
                    : "Saving..."
                  : isBn
                    ? "সেভ করুন"
                    : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
