"use client";

import { Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

const items = [
  {
    icon: Truck,
    en: "Fast Delivery Nationwide",
    bn: "সারাদেশে দ্রুত ডেলিভারি",
  },
  {
    icon: ShieldCheck,
    en: "Cash on Delivery",
    bn: "ক্যাশ অন ডেলিভারি",
  },
  {
    icon: RotateCcw,
    en: "Easy 7-Day Returns",
    bn: "৭ দিনে সহজ রিটার্ন",
  },
  {
    icon: Headphones,
    en: "24/7 Support",
    bn: "২৪/৭ কাস্টমার সাপোর্ট",
  },
];

export default function TrustStrip() {
  const { locale } = useLanguage();

  return (
    <section
      aria-label="Store guarantees"
      className="w-full border-y border-slate-200/70 bg-white/80"
    >
      <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-3 px-4 py-3 sm:px-6 lg:grid-cols-4 lg:px-8 xl:px-10">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.en}
              className="flex items-center justify-center gap-2 text-xs font-medium text-slate-700 sm:text-[13px]"
            >
              <Icon
                className="h-4 w-4 shrink-0 text-[#09090B]"
                strokeWidth={1.8}
              />
              <span className="truncate">
                {locale === "bn" ? item.bn : item.en}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
