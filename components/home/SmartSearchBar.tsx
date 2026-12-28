"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Search, Sparkles, X } from "lucide-react";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface SmartSearchProduct {
  _id: string;
  title: string;
  category: string;
  price: number;
  flashSalePrice?: number;
  isFlashSale?: boolean;
  images?: Array<{ url: string }>;
}

interface SearchIntent {
  minPrice: number | null;
  maxPrice: number | null;
  aiVectorUsed: boolean;
}

const QUICK_CHIPS = [
  "অফিস পাঞ্জাবি ২০০০ টাকার মধ্যে",
  "Cotton Shirt",
  "Biyer Panjabi",
  "Under 1500",
];

export default function SmartSearchBar() {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SmartSearchProduct[]>([]);
  const [intent, setIntent] = useState<SearchIntent | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setIntent(null);
      setOpen(false);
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
          setOpen(true);
        }
      } catch {
        // Silent fail on transient network error
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <section className="w-full border-b border-slate-200/80 bg-white py-2.5">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="relative mx-auto max-w-3xl">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3.5 py-2 transition focus-within:border-indigo-600 focus-within:bg-white">
          <Sparkles className="h-4 w-4 shrink-0 text-amber-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (results.length > 0) setOpen(true);
            }}
            placeholder={t.nav.searchPlaceholder}
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
          {loading ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-slate-400" />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setResults([]);
                setOpen(false);
              }}
              aria-label="Clear search"
              className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
          )}
        </div>

        {/* Quick Bangla/Banglish suggestion chips */}
        <div className="mt-2 hidden flex-wrap items-center justify-center gap-1.5 sm:flex">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setQuery(chip)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-black"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Live Dropdown Results */}
        {open && (
          <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            {intent && (intent.maxPrice || intent.minPrice) && (
              <div className="flex items-center gap-2 border-b bg-slate-50 px-4 py-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">AI Filter:</span>
                {intent.minPrice && (
                  <span className="rounded-full bg-white px-2 py-0.5 border">
                    Min {formatBDT(intent.minPrice)}
                  </span>
                )}
                {intent.maxPrice && (
                  <span className="rounded-full bg-white px-2 py-0.5 border">
                    Max {formatBDT(intent.maxPrice)}
                  </span>
                )}
              </div>
            )}

            {results.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-slate-500">
                {t.common.noResults}
              </div>
            ) : (
              <ul className="divide-y">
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
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.category}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-bold text-slate-900">
                          {formatBDT(displayPrice)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
