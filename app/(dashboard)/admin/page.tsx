"use client";

import Link from "next/link";
import {
  Boxes,
  ExternalLink,
  ImageIcon,
  PhoneMissed,
  Plus,
  ShoppingCart,
  Sparkles,
  TicketPercent,
} from "lucide-react";

import AiBusinessAssistant from "@/components/dashboard/admin/AiBusinessAssistant";
import LowStockProducts from "@/components/dashboard/admin/LowStockProducts";
import RecentOrders from "@/components/dashboard/admin/RecentOrders";
import StatsCards from "@/components/dashboard/admin/StatsCards";
import { useDashboard } from "@/hooks/useDashboard";
import { useLanguage } from "@/providers/LanguageProvider";

export default function AdminDashboard() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const { data, isLoading, isError, refetch, isFetching } = useDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 rounded-2xl bg-slate-200/70" />
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200/70" />
          ))}
        </div>
        <div className="h-80 rounded-2xl bg-slate-200/70" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <p className="font-semibold text-red-700">Failed to load dashboard.</p>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-4 rounded-xl bg-red-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-800 disabled:opacity-50"
        >
          {isFetching ? "Retrying..." : "Retry"}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Store Header + 1-Click Quick Actions */}
      <div className="rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "স্বাগতম, অ্যাডমিন" : "Welcome back, Admin"}
            </h1>
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "এক জায়গা থেকেই আপনার অর্ডার, স্টক এবং কুরিয়ার পরিচালনা করুন।"
                : "Track revenue, manage inventory, and fulfill orders from one place."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <Link
              href="/admin/products"
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-500 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              {isBn ? "প্রোডাক্ট যোগ করুন" : "Add Product"}
            </Link>
            <Link
              href="/admin/orders"
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 sm:text-sm"
            >
              <ShoppingCart className="h-4 w-4 text-emerald-400" />
              {isBn ? "অর্ডারসমূহ" : "Orders"}
            </Link>
            <Link
              href="/admin/coupons"
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 sm:text-sm"
            >
              <TicketPercent className="h-4 w-4 text-rose-400" />
              {isBn ? "কুপন" : "Coupons"}
            </Link>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 sm:text-sm"
            >
              <ExternalLink className="h-4 w-4 text-sky-400" />
              {isBn ? "লাইভ স্টোর" : "Live Store"}
            </Link>
          </div>
        </div>
      </div>

      {/* Color-Coded KPI Cards (2x2 on Mobile, 4-col on Desktop) */}
      <StatsCards
        totalUsers={data.totalUsers}
        totalProducts={data.totalProducts}
        totalOrders={data.totalOrders}
        totalRevenue={data.totalRevenue}
      />

      {/* AI Business Assistant + Color-Coded Order Pipeline + Quick Operations */}
      <div className="grid gap-6 lg:grid-cols-3">
        <AiBusinessAssistant
          todayOrders={data.todayOrders ?? 0}
          todayRevenue={data.todayRevenue ?? 0}
          abandonedCount={data.abandonedCount ?? 0}
          lowStockCount={data.lowStockProducts.length}
          statusCounts={
            data.orderStatusCounts ?? {
              Pending: 0,
              Processing: 0,
              Delivered: 0,
              Cancelled: 0,
            }
          }
        />

        <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-base font-bold text-slate-950">
              {isBn ? "দ্রুত কাজসমূহ" : "Quick Operations"}
            </h2>
            <p className="text-xs text-slate-500">
              {isBn
                ? "স্টোরের দৈনন্দিন কাজগুলোতে সরাসরি যান"
                : "Jump straight into daily store tasks"}
            </p>

            <div className="mt-4 space-y-2.5">
              <Link
                href="/admin/inventory"
                className="flex items-center gap-3 rounded-md border border-slate-100 bg-slate-50/70 p-3 transition hover:border-slate-300 hover:bg-white"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-indigo-600 text-white">
                  <Boxes className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {isBn ? "ইনভেন্টরি ও স্টক লেজার" : "Inventory & Stock Ledger"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {isBn ? "রিস্টক অ্যালার্ট ও স্টক মূল্য" : "Restock alerts & valuation"}
                  </p>
                </div>
              </Link>

              <Link
                href="/admin/abandoned"
                className="flex items-center gap-3 rounded-md border border-slate-100 bg-slate-50/70 p-3 transition hover:border-slate-300 hover:bg-white"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-500 text-white">
                  <PhoneMissed className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {isBn ? "অসম্পূর্ণ অর্ডার" : "Incomplete Orders"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {isBn ? "কল করে অর্ডার কনফার্ম করুন" : "Call & recover abandoned carts"}
                  </p>
                </div>
              </Link>

              <Link
                href="/admin/hero"
                className="flex items-center gap-3 rounded-md border border-slate-100 bg-slate-50/70 p-3 transition hover:border-slate-300 hover:bg-white"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-600 text-white">
                  <ImageIcon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {isBn ? "হিরো ব্যানার" : "Hero Banners"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {isBn ? "হোমপেজের ব্যানার ও অফার বদলান" : "Update homepage slides & offers"}
                  </p>
                </div>
              </Link>
            </div>
          </div>

          <Link
            href="/admin/settings"
            className="mt-5 inline-flex w-full items-center justify-center rounded-md border border-slate-200 py-2.5 text-xs font-bold text-slate-700 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
          >
            {isBn ? "স্টোর ও ডেলিভারি সেটিংস" : "Store & Delivery Settings"}
          </Link>
        </div>
      </div>

      {/* Recent Orders & Low Stock Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentOrders orders={data.recentOrders} />
        <LowStockProducts products={data.lowStockProducts} />
      </div>
    </div>
  );
}
