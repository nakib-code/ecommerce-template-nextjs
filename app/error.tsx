"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#FAF9F6] px-4 py-16 text-center">
      <div className="max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <AlertTriangle className="h-6 w-6" />
        </div>

        <h1 className="mt-4 text-xl font-black tracking-tight text-[#0F172A]">
          {isBn ? "কিছু একটা সমস্যা হয়েছে" : "Something Went Wrong"}
        </h1>

        <p className="mt-2 text-xs leading-6 text-slate-500 sm:text-sm">
          {isBn
            ? "দুঃখিত! পেজটি লোড করতে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
            : "Sorry, an unexpected error occurred while loading this page. Please try again."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0F172A] px-4 text-xs font-bold text-white transition hover:bg-slate-800 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            {isBn ? "আবার চেষ্টা করুন" : "Try Again"}
          </button>

          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-bold text-[#0F172A] transition hover:border-[#0F172A] sm:text-sm"
          >
            <Home className="h-4 w-4" />
            {isBn ? "হোমপেজে যান" : "Go Home"}
          </Link>
        </div>
      </div>
    </div>
  );
}
