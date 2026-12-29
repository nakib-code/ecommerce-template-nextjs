import type { Metadata } from "next";

import ComboBuilder from "@/components/combo/ComboBuilder";
import ComboHeroHeader from "@/components/combo/ComboHeroHeader";
import { getComboProducts } from "@/service/product.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Combo Builder — Pick 3+ Products",
  description:
    "কম্বো হলে কমপক্ষে ৩টি প্রোডাক্ট নিন। যেকোনো ৩টি বা তার বেশি আইটেম সিলেক্ট করে কম্বো তৈরি করুন।",
};

export default async function ComboPage() {
  const products = await getComboProducts();

  return (
    <div className="min-h-[70vh] bg-[#FAF9F6]">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10 2xl:px-12">
        <ComboHeroHeader productCount={products.length} />
        {products.length > 0 && <ComboBuilder products={products} />}
      </div>
    </div>
  );
}
