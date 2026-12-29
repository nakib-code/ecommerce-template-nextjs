
"use client";

import { useEffect, useState } from "react";
import { Clock, Zap, Flame } from "lucide-react";

import { getActiveFlashSalePricing } from "@/lib/flash-sale";
import { useLanguage } from "@/providers/LanguageProvider";
import type { IProduct } from "@/types";
import FlashSaleCard from "../products/FlashSaleCard";

interface FlashSaleProps {
  products: IProduct[];
}

export default function FlashSale({
  products,
}: FlashSaleProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const [currentTime, setCurrentTime] = useState<number | null>(
    null
  );

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(Date.now());
    };

    updateTime();

    const interval = window.setInterval(updateTime, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const activeFlashSaleProducts = products.filter((product) => {
    if (currentTime === null) {
      return false;
    }

    return getActiveFlashSalePricing(product, currentTime).isActive;
  });

  if (activeFlashSaleProducts.length === 0) {
    return null;
  }

  return (
    <section className="w-full py-6 sm:py-8 lg:py-10">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Flash Sale Header */}
        <div className="relative isolate overflow-hidden rounded-xl bg-gradient-to-br from-[#0F172A] via-slate-900 to-rose-950 px-4 py-5 text-white shadow-lg sm:px-7 sm:py-7 lg:px-9">
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Title */}
            <div className="min-w-0">
              <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-md border border-yellow-400/20 bg-yellow-400/10 px-2.5 py-1">
                <Zap
                  size={14}
                  className="fill-yellow-400 text-yellow-400"
                />

                <span className="text-[10px] font-bold uppercase tracking-wider text-yellow-300 sm:text-xs">
                  {isBn ? "সীমিত সময়ের অফার" : "Limited Time Offers"}
                </span>
              </div>

              <h2 className="flex flex-wrap items-center gap-2 text-2xl font-black tracking-tight sm:text-4xl">
                {isBn ? "ফ্ল্যাশ সেল" : "Flash Sale"}
                <Flame
                  size={26}
                  className="fill-orange-500 text-orange-500 sm:size-8"
                />
              </h2>

              <p className="mt-2 max-w-lg text-xs leading-5 text-white/70 sm:text-sm sm:leading-6">
                {isBn
                  ? "সময় শেষ হওয়ার আগেই আপনার পছন্দের প্রোডাক্টগুলো স্পেশাল ডিসকাউন্টে অর্ডার করুন।"
                  : "Grab your favorite products at special prices before these limited-time deals disappear."}
              </p>
            </div>

            {/* Active deals count */}
            <div className="flex shrink-0 items-center gap-3 self-start rounded-lg border border-white/10 bg-white/[0.06] px-4 py-2.5 backdrop-blur-sm sm:self-auto">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-rose-500/20">
                <Clock size={18} className="text-rose-300" />
              </div>

              <div>
                <p className="text-xl font-extrabold leading-none tabular-nums sm:text-2xl">
                  {activeFlashSaleProducts.length}
                </p>

                <p className="mt-1 text-xs font-medium text-white/65">
                  {isBn
                    ? "অ্যাক্টিভ ডিল"
                    : activeFlashSaleProducts.length === 1
                    ? "Active Deal"
                    : "Active Deals"}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom accent */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-rose-600 via-orange-400 to-yellow-400"
          />
        </div>

        {/* Flash Sale Products */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {activeFlashSaleProducts.map((product) => (
            <FlashSaleCard
              key={product._id}
              product={product}
              now={currentTime}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
