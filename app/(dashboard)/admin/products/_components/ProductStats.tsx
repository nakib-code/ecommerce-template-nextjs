"use client";

import {
  AlertCircle,
  CheckCircle2,
  Package,
  Star,
  Zap,
} from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

export interface ProductStatsSummary {
  totalProducts: number;
  inStock: number;
  outOfStock: number;
  featuredProducts: number;
  flashSaleProducts: number;
}

interface ProductStatsProps {
  stats: ProductStatsSummary;
}

export default function ProductStats({ stats }: ProductStatsProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const cards = [
    {
      label: isBn ? "মোট প্রোডাক্ট" : "Total Products",
      value: stats.totalProducts,
      icon: Package,
      tint: "border-indigo-200/80 bg-indigo-50/40",
      iconBg: "bg-indigo-600 text-white",
    },
    {
      label: isBn ? "স্টকে আছে" : "In Stock",
      value: stats.inStock,
      icon: CheckCircle2,
      tint: "border-emerald-200/80 bg-emerald-50/40",
      iconBg: "bg-emerald-600 text-white",
    },
    {
      label: isBn ? "স্টক শেষ" : "Out of Stock",
      value: stats.outOfStock,
      icon: AlertCircle,
      tint: "border-rose-200/80 bg-rose-50/40",
      iconBg: "bg-rose-600 text-white",
    },
    {
      label: isBn ? "ফিচার্ড" : "Featured",
      value: stats.featuredProducts,
      icon: Star,
      tint: "border-amber-200/80 bg-amber-50/40",
      iconBg: "bg-amber-500 text-white",
    },
    {
      label: isBn ? "ফ্ল্যাশ সেল" : "Flash Sale",
      value: stats.flashSaleProducts,
      icon: Zap,
      tint: "border-violet-200/80 bg-violet-50/40",
      iconBg: "bg-violet-600 text-white",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-lg border p-4 ${card.tint}`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-semibold text-slate-600">
                {card.label}
              </p>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${card.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-950">
              {card.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
