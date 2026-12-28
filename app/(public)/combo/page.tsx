import type { Metadata } from "next";
import { CheckCircle2, PackagePlus, Sparkles } from "lucide-react";

import ComboBuilder from "@/components/combo/ComboBuilder";
import { getComboProducts } from "@/service/product.service";

export const metadata: Metadata = {
  title: "Combo Builder — Pick 3+ Products",
  description:
    "কম্বো হলে কমপক্ষে ৩টি প্রোডাক্ট নিন। যেকোনো ৩টি বা তার বেশি আইটেম সিলেক্ট করে কম্বো তৈরি করুন।",
};

export default async function ComboPage() {
  const products = await getComboProducts();

  return (
    <div
      className="
        mx-auto
        w-full
        max-w-[1600px]
        px-4
        py-6
        sm:px-6
        sm:py-8
        lg:px-8
        xl:px-10
        2xl:px-12
      "
    >
      {/* 3-Step Combo Guide Banner */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 p-5 text-white sm:mb-8 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Save More With Bundles
            </span>
            <h1 className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">
              Build Your Own Combo (Pick 3+ Items)
            </h1>
          </div>

          <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3 sm:gap-4">
            <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2">
              <PackagePlus className="h-4 w-4 shrink-0 text-amber-400" />
              <span>1. Pick any 3+ items</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>2. Unlock combo price</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" />
              <span>3. Fast COD checkout</span>
            </div>
          </div>
        </div>
      </div>

      <ComboBuilder products={products} />
    </div>
  );
}
