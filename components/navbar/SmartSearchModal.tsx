"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Search, X } from "lucide-react";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface SmartSearchProduct {
  _id: string;
  title: string;
  category: string;
  price: number;
  flashSalePrice?: number;
  isFlashSale?: boolean;
}

interface SearchIntent {
  minPrice: number | null;
  maxPrice: number | null;
}

export default function SmartSearchModal() {
  const { t, locale } = useLanguage();
  const isBn = locale === "bn";

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SmartSearchProduct[]>([]);
  const [intent, setIntent] = useState<SearchIntent | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setIntent(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search/smart?q=${encodeURIComponent(trimmed)}&limit=6`
        );
        const json = await res.json();
        if (res.ok && json.success) {
          setResults(json.data || []);
          setIntent(json.intent || null);
        }
      } catch {
        // Silent fail
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search products"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-slate-100/80 text-slate-700 transition hover:bg-slate-200/80 hover:text-[#0F172A]"
      >
        <Search size={19} strokeWidth={2.2} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-20 backdrop-blur-[2px]">
          <div className="w-full max-w-2xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl">
            {/* Search Input Row */}
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
              <Search className="h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 sm:text-base"
              />
              {loading && (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-slate-400" />
              )}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQuery("");
                }}
                aria-label="Close search"
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Active Price Filter Indicator */}
            {intent && (intent.minPrice || intent.maxPrice) && (
              <div className="flex items-center gap-2 border-b bg-slate-50 px-4 py-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">
                  {isBn ? "ফিল্টার:" : "Filter:"}
                </span>
                {intent.minPrice && (
                  <span className="rounded border bg-white px-2 py-0.5 font-medium">
                    Min {formatBDT(intent.minPrice)}
                  </span>
                )}
                {intent.maxPrice && (
                  <span className="rounded border bg-white px-2 py-0.5 font-medium">
                    Max {formatBDT(intent.maxPrice)}
                  </span>
                )}
              </div>
            )}

            {/* Results */}
            <div className="max-h-96 overflow-y-auto">
              {!query.trim() ? (
                <div className="px-4 py-6 text-center text-xs text-slate-500">
                  {isBn
                    ? "বাংলা, বাংলিশ বা ইংরেজিতে যেকোনো প্রোডাক্ট খুঁজুন (যেমন: পাঞ্জাবি ২০০০ টাকার মধ্যে)"
                    : "Search in Bangla, Banglish, or English (e.g. Cotton Shirt under 2000)"}
                </div>
              ) : results.length === 0 && !loading ? (
                <div className="px-4 py-8 text-center text-sm text-slate-500">
                  {t.common.noResults}
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {results.map((item) => {
                    const displayPrice =
                      item.isFlashSale && item.flashSalePrice
                        ? item.flashSalePrice
                        : item.price;

                    return (
                      <li key={item._id}>
                        <Link
                          href={`/products/${item._id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-slate-50"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-950">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {item.category}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-bold text-slate-950">
                            {formatBDT(displayPrice)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
