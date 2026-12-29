"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  PackageOpen,
  PackagePlus,
  Tag,
} from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

interface ComboHeroHeaderProps {
  productCount: number;
}

export default function ComboHeroHeader({
  productCount,
}: ComboHeroHeaderProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  if (productCount === 0) {
    return (
      <div className="mx-auto my-8 max-w-lg rounded-xl border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <PackageOpen className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-[#0F172A]">
          {isBn
            ? "এই মুহূর্তে কোনো কম্বো অফার চালু নেই"
            : "No Combo Offers Available Right Now"}
        </h1>
        <p className="mt-2 text-xs leading-5 text-slate-500 sm:text-sm">
          {isBn
            ? "নতুন কম্বো প্যাকেজ যুক্ত হলে এখানে দেখতে পাবেন। আপাতত আমাদের জনপ্রিয় সব প্রোডাক্ট দেখুন।"
            : "Check back soon for bundle deals, or browse our latest products now."}
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[#0F172A] px-5 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          {isBn ? "সব প্রোডাক্ট দেখুন" : "Browse All Products"}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <section className="mb-6 overflow-hidden rounded-xl bg-[#0F172A] p-5 text-white shadow-sm sm:p-7">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-400">
            <Tag className="h-3.5 w-3.5" />
            {isBn ? "কম্বো প্যাক ও স্পেশাল সেভিংস" : "Bundle & Save"}
          </span>

          <h1 className="mt-2.5 text-xl font-black tracking-tight sm:text-3xl">
            {isBn
              ? "নিজের পছন্দমতো কম্বো তৈরি করুন"
              : "Build Your Own Combo Pack"}
          </h1>

          <p className="mt-1.5 text-xs leading-5 text-slate-300 sm:text-sm">
            {isBn
              ? "যেকোনো ৩টি বা তার বেশি প্রোডাক্ট একসাথে বেছে নিন আর সাথে সাথেই স্পেশাল কম্বো ডিসকাউন্ট উপভোগ করুন।"
              : "Pick any 3 or more items together to unlock exclusive bundle savings with fast Cash on Delivery."}
          </p>
        </div>

        {/* 3 Clean Steps */}
        <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3 sm:gap-3">
          <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-500/20 text-amber-400">
              <PackagePlus className="h-4 w-4" />
            </span>
            <div>
              <p className="font-bold text-white">
                {isBn ? "১. ৩+ পণ্য বাছাই" : "1. Pick 3+ Items"}
              </p>
              <p className="text-[10px] text-slate-400">
                {isBn ? "যেকোনো প্রোডাক্ট মিক্স করুন" : "Mix & match freely"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/20 text-emerald-400">
              <Tag className="h-4 w-4" />
            </span>
            <div>
              <p className="font-bold text-white">
                {isBn ? "২. কম্বো প্রাইস আনলক" : "2. Unlock Savings"}
              </p>
              <p className="text-[10px] text-slate-400">
                {isBn ? "অটো ডিসকাউন্ট যুক্ত হবে" : "Auto bundle price"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sky-500/20 text-sky-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <p className="font-bold text-white">
                {isBn ? "৩. দ্রুত COD অর্ডার" : "3. Fast COD Order"}
              </p>
              <p className="text-[10px] text-slate-400">
                {isBn ? "পণ্য হাতে পেয়ে পেমেন্ট" : "Pay at doorstep"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
