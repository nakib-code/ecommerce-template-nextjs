"use client";

import Link from "next/link";
import { Package, ShoppingCart, TrendingUp, Users } from "lucide-react";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface Props {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

export default function StatsCards({
  totalUsers,
  totalProducts,
  totalOrders,
  totalRevenue,
}: Props) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const cards = [
    {
      title: isBn ? "মোট বিক্রি" : "Total Revenue",
      value: formatBDT(totalRevenue),
      subtitle: isBn ? "ডেলিভার্ড ও পেইড" : "Delivered & paid",
      href: "/admin/orders",
      icon: TrendingUp,
      cardTint: "border-emerald-200/80 bg-emerald-50/40",
      badgeClass: "bg-emerald-600 text-white",
    },
    {
      title: isBn ? "মোট অর্ডার" : "Total Orders",
      value: totalOrders.toLocaleString(),
      subtitle: isBn ? "সর্বমোট অর্ডার" : "All-time orders",
      href: "/admin/orders",
      icon: ShoppingCart,
      cardTint: "border-blue-200/80 bg-blue-50/40",
      badgeClass: "bg-blue-600 text-white",
    },
    {
      title: isBn ? "প্রোডাক্ট" : "Products",
      value: totalProducts.toLocaleString(),
      subtitle: isBn ? "সক্রিয় ক্যাটালগ" : "Active catalog",
      href: "/admin/products",
      icon: Package,
      cardTint: "border-indigo-200/80 bg-indigo-50/40",
      badgeClass: "bg-indigo-600 text-white",
    },
    {
      title: isBn ? "কাস্টমার" : "Customers",
      value: totalUsers.toLocaleString(),
      subtitle: isBn ? "নিবন্ধিত ইউজার" : "Registered users",
      href: "/admin/users",
      icon: Users,
      cardTint: "border-amber-200/80 bg-amber-50/40",
      badgeClass: "bg-amber-600 text-white",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <Link
            key={card.href + card.title}
            href={card.href}
            className={`group rounded-lg border p-4 transition-all duration-150 hover:shadow-sm sm:p-5 ${card.cardTint}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-600 sm:text-sm">
                  {card.title}
                </p>
                <h2 className="mt-1.5 truncate text-xl font-extrabold tracking-tight text-slate-950 sm:mt-2 sm:text-2xl">
                  {card.value}
                </h2>
                <p className="mt-1 hidden text-xs text-slate-500 sm:block">
                  {card.subtitle}
                </p>
              </div>

              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md sm:h-10 sm:w-10 ${card.badgeClass}`}
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
