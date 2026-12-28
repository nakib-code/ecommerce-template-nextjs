"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Plus } from "lucide-react";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";
import type { LowStockProduct } from "@/types/dashboard.types";

type Props = {
  products: LowStockProduct[];
};

export default function LowStockProducts({ products }: Props) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-950">
            {isBn ? "লো-স্টক অ্যালার্ট" : "Low Stock Alerts"}
          </h2>
          <p className="text-xs text-slate-500">
            {isBn ? "যেসব প্রোডাক্টের স্টক কমে গেছে" : "Items running low in inventory"}
          </p>
        </div>

        <Link
          href="/admin/inventory"
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
        >
          {isBn ? "ইনভেন্টরি" : "Inventory"}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-800">
            {isBn ? "স্টক একদম ঠিক আছে!" : "Inventory looks healthy!"}
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            {isBn
              ? "কোনো প্রোডাক্টের স্টক লিমিটের নিচে নামেনি।"
              : "No products are currently below their low-stock threshold."}
          </p>
          <Link
            href="/admin/products"
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            {isBn ? "প্রোডাক্ট যোগ করুন" : "Add Product"}
          </Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {products.map((product) => (
            <Link
              key={product._id}
              href="/admin/inventory"
              className="flex items-center justify-between gap-3 rounded-md border border-slate-100 bg-slate-50/60 p-3 transition hover:border-slate-300 hover:bg-white"
            >
              <div className="flex min-w-0 items-center gap-3">
                {product.images?.[0]?.url ? (
                  <Image
                    src={product.images[0].url}
                    alt={product.title}
                    width={44}
                    height={44}
                    className="h-11 w-11 shrink-0 rounded-md object-cover ring-1 ring-slate-200/70"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-medium text-slate-400">
                    No img
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {product.title}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {formatBDT(product.price)}
                  </p>
                </div>
              </div>

              <span
                className={`shrink-0 rounded px-2.5 py-1 text-xs font-bold ${
                  product.stock === 0
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {product.stock} {isBn ? "বাকি" : "left"}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
