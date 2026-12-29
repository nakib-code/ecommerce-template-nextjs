"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PackagePlus } from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

interface PromoBannerProps {
  hasCombo?: boolean;
}

export default function PromoBanner({ hasCombo = true }: PromoBannerProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <section aria-label="Featured promotions" className="w-full py-1 sm:py-3">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        {/* Modern Bento Promo Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          {/* Primary Promo Card (expands to full width when no combo products exist) */}
          <div
            className={`relative isolate flex min-h-[240px] flex-col justify-end overflow-hidden rounded-xl bg-[#0F172A] p-5 sm:min-h-[320px] sm:p-9 lg:p-10 ${
              hasCombo ? "lg:col-span-8" : "lg:col-span-12"
            }`}
          >
            <Image
              src="/promo-banner.png"
              alt="New season collection"
              fill
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover object-center -z-20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/55 to-black/15"
            />

            <div className="max-w-lg">
              <span className="inline-flex items-center rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300 backdrop-blur">
                {isBn ? "স্পেশাল কালেকশন" : "Season Spotlight"}
              </span>

              <h2 className="mt-3 text-xl font-extrabold tracking-tight text-white sm:text-4xl">
                {isBn
                  ? "প্রতিদিনের স্টাইলে নতুনত্ব আনুন।"
                  : "Upgrade Your Everyday Style."}
              </h2>

              <p className="mt-2 text-xs leading-5 text-white/80 sm:text-sm sm:leading-6">
                {isBn
                  ? "সেরা মানের বাছাইকৃত প্রোডাক্ট এখন সাশ্রয়ী দামে সরাসরি আপনার দরজায়।"
                  : "Handpicked essentials crafted for comfort, quality, and effortless daily wear."}
              </p>

              <Link
                href="/products"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#0F172A] transition hover:bg-slate-100 sm:mt-5 sm:px-5 sm:py-2.5 sm:text-sm"
              >
                {isBn ? "কালেকশন দেখুন" : "Explore Collection"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Combo Builder Spotlight Card (4 cols — auto-hidden when no combo products exist) */}
          {hasCombo && (
          <div className="relative isolate flex min-h-[220px] flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-slate-100 via-white to-amber-50/70 p-5 sm:p-8 lg:col-span-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0F172A] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                <PackagePlus className="h-3.5 w-3.5 text-amber-400" />
                {isBn ? "কম্বো অফার" : "Bundle & Save"}
              </span>

              <h3 className="mt-3.5 text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
                {isBn ? (
                  <>
                    ৩টি+ প্রোডাক্ট নিন,
                    <span className="block text-slate-500">
                      কম্বো ডিসকাউন্ট পান।
                    </span>
                  </>
                ) : (
                  <>
                    Pick 3+ Items,
                    <span className="block text-slate-500">
                      Unlock Combo Price.
                    </span>
                  </>
                )}
              </h3>

              <p className="mt-2 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
                {isBn
                  ? "পছন্দের ৩টি বা তার বেশি প্রোডাক্ট একসাথে অর্ডার করলেই পাবেন স্পেশাল কম্বো প্রাইস।"
                  : "Mix and match your favorite products into one bundle and save instantly at checkout."}
              </p>
            </div>

            <div className="mt-5">
              <Link
                href="/combo"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 sm:px-5 sm:py-2.5 sm:text-sm"
              >
                {isBn ? "কম্বো তৈরি করুন" : "Build a Combo"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          )}
        </div>
      </div>
    </section>
  );
}
