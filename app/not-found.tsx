"use client";

import Link from "next/link";
import { ArrowLeft, Home, Search } from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

export default function NotFound() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#FAF9F6] px-4 py-16 text-center">
      <div className="max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
        <span className="inline-flex rounded-md bg-amber-50 px-3 py-1 text-xs font-black tracking-wider text-amber-700">
          404
        </span>

        <h1 className="mt-4 text-2xl font-black tracking-tight text-[#0F172A]">
          {isBn ? "পেজটি খুঁজে পাওয়া যায়নি" : "Page Not Found"}
        </h1>

        <p className="mt-2 text-xs leading-6 text-slate-500 sm:text-sm">
          {isBn
            ? "আপনি যে লিংকটি খুঁজছেন তা হয়তো সরানো হয়েছে অথবা ভুল লিংক দেওয়া হয়েছে।"
            : "The page you are looking for might have been moved or doesn't exist."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0F172A] px-4 text-xs font-bold text-white transition hover:bg-slate-800 sm:text-sm"
          >
            <Home className="h-4 w-4" />
            {isBn ? "হোমপেজে যান" : "Go Home"}
          </Link>

          <Link
            href="/products"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-bold text-[#0F172A] transition hover:border-[#0F172A] sm:text-sm"
          >
            <Search className="h-4 w-4" />
            {isBn ? "সব প্রোডাক্ট দেখুন" : "Browse Shop"}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => window.history.back()}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isBn ? "আগের পেজে ফিরে যান" : "Go Back"}
        </button>
      </div>
    </div>
  );
}
