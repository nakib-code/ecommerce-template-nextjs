"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";

import ProductCard from "@/components/products/ProductCard";
import { useLanguage } from "@/providers/LanguageProvider";
import type { IProduct } from "@/types";

interface Props {
  featuredProducts: IProduct[];
  flashSaleProducts: IProduct[];
}

export default function ProductShowcaseTabs({
  featuredProducts,
  flashSaleProducts,
}: Props) {
  const { locale } = useLanguage();
  const [activeTab, setActiveTab] = useState<"featured" | "flash">("featured");

  const products =
    activeTab === "featured" ? featuredProducts : flashSaleProducts;

  return (
    <section
      id="featured-products"
      aria-label="Product showcase"
      className="w-full"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        {/* Clean Minimalist Header */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-2xl">
            {locale === "bn" ? "জনপ্রিয় প্রোডাক্টসমূহ" : "Featured Products"}
          </h2>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <div className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setActiveTab("featured")}
                className={`flex h-full items-center rounded-md px-3.5 text-xs font-bold transition sm:px-4 sm:text-sm ${
                  activeTab === "featured"
                    ? "bg-[#0F172A] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#0F172A]"
                }`}
              >
                {locale === "bn" ? "ফিচার্ড" : "Featured"}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("flash")}
                className={`inline-flex h-full items-center gap-1.5 rounded-md px-3.5 text-xs font-bold transition sm:px-4 sm:text-sm ${
                  activeTab === "flash"
                    ? "bg-[#E11D48] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#E11D48]"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                {locale === "bn" ? "হট ডিলস" : "Hot Deals"}
              </button>
            </div>

            <Link
              href="/products"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-bold text-[#0F172A] shadow-xs transition hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-white sm:px-4 sm:text-sm"
            >
              {locale === "bn" ? "সব দেখুন" : "Shop All"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white px-5 py-10 text-center">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                {locale === "bn"
                  ? "এই সেকশনে এখনো কোনো প্রোডাক্ট নেই।"
                  : "No products in this tab yet."}
              </p>
              <Link
                href="/products"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:underline"
              >
                {locale === "bn" ? "সব প্রোডাক্ট দেখুন" : "Browse all products"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
