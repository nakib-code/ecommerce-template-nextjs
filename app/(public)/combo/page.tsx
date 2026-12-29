import type { Metadata } from "next";

import ComboBuilder from "@/components/combo/ComboBuilder";
import ComboHeroHeader from "@/components/combo/ComboHeroHeader";
import CuratedComboGrid from "@/components/combo/CuratedComboGrid";
import {
  getComboRuleSettings,
  getPublicComboPackages,
} from "@/lib/combo-settings";
import { formatBDT } from "@/lib/currency";
import { getComboProducts } from "@/service/product.service";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Combo Offers & Bundles",
  description:
    "রেডি কম্বো প্যাকেজ অর্ডার করুন অথবা পছন্দমতো প্রোডাক্ট বেছে নিয়ে নিজের কম্বো তৈরি করে বেশি সেভ করুন।",
};

export default async function ComboPage() {
  const [products, packages, rules] = await Promise.all([
    getComboProducts(),
    getPublicComboPackages(),
    getComboRuleSettings(),
  ]);

  const hasRuleBanner =
    rules.comboDiscountType !== "none" || rules.comboFreeDelivery;

  return (
    <div className="min-h-[70vh] bg-[#FAF9F6]">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10 2xl:px-12">
        <ComboHeroHeader productCount={products.length + packages.length} />

        {/* Dynamic Combo Discount Rules Banner */}
        {hasRuleBanner && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs font-semibold text-[#0F172A] sm:text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#F59E0B] px-2 py-0.5 text-[11px] font-extrabold text-[#0F172A]">
                কম্বো অফার
              </span>
              <span>
                কমপক্ষে {rules.comboMinItems}টি প্রোডাক্ট নিলে পাচ্ছেন
                {rules.comboDiscountType === "percentage" &&
                rules.comboDiscountValue > 0
                  ? ` ${rules.comboDiscountValue}% অতিরিক্ত ছাড়`
                  : rules.comboDiscountType === "fixed" &&
                      rules.comboDiscountValue > 0
                    ? ` ${formatBDT(rules.comboDiscountValue)} ফিক্সড ছাড়`
                    : ""}
                {rules.comboFreeDelivery ? " + ফ্রি ডেলিভারি!" : "!"}
              </span>
            </div>
          </div>
        )}

        {/* Ready-Made Curated Combo Packages */}
        <CuratedComboGrid packages={packages} />

        {/* Mix & Match Combo Builder */}
        {products.length > 0 && <ComboBuilder products={products} />}
      </div>
    </div>
  );
}
