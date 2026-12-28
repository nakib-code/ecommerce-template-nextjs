"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PackagePlus, Sparkles } from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

export default function PromoBanner() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <section aria-label="Featured promotions" className="w-full py-2 sm:py-4">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        {/* Modern 2-Card Bento Promo Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          {/* Primary Promo Card (8 cols) */}
          <div className="relative isolate flex min-h-[280px] flex-col justify-end overflow-hidden rounded-3xl bg-slate-950 p-6 sm:min-h-[340px] sm:p-9 lg:col-span-8 lg:p-10">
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
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                {isBn ? "স্পেশাল কালেকশন" : "Season Spotlight"}
              </span>

              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                {isBn
                  ? "প্রতিদিনের স্টাইলে নতুনত্ব আনুন।"
                  : "Upgrade Your Everyday Style."}
              </h2>

              <p className="mt-2.5 text-sm leading-6 text-white/80">
                {isBn
                  ? "সেরা মানের বাছাইকৃত প্রোডাক্ট এখন সাশ্রয়ী দামে সরাসরি আপনার দরজায়।"
                  : "Handpicked essentials crafted for comfort, quality, and effortless daily wear."}
              </p>

              <Link
                href="/products"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
              >
                {isBn ? "কালেকশন দেখুন" : "Explore Collection"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Combo Builder Spotlight Card (4 cols) */}
          <div className="relative isolate flex min-h-[240px] flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-100 via-white to-amber-50/70 p-6 sm:p-8 lg:col-span-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                <PackagePlus className="h-3.5 w-3.5 text-amber-400" />
                {isBn ? "কম্বো অফার" : "Bundle & Save"}
              </span>

              <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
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

              <p className="mt-2.5 text-sm leading-6 text-slate-600">
                {isBn
                  ? "পছন্দের ৩টি বা তার বেশি প্রোডাক্ট একসাথে অর্ডার করলেই পাবেন স্পেশাল কম্বো প্রাইস।"
                  : "Mix and match your favorite products into one bundle and save instantly at checkout."}
              </p>
            </div>

            <div className="mt-6">
              <Link
                href="/combo"
                className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                {isBn ? "কম্বো তৈরি করুন" : "Build a Combo"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
