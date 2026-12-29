"use client";

import { useLanguage } from "@/providers/LanguageProvider";

export default function CategorySectionHeader() {
  const { locale } = useLanguage();

  return (
    <div className="mb-3.5 sm:mb-4">
      <h2 className="text-lg font-extrabold tracking-tight text-[#0F172A] sm:text-xl">
        {locale === "bn" ? "ক্যাটাগরি অনুযায়ী শপ করুন" : "Shop by Category"}
      </h2>
    </div>
  );
}
