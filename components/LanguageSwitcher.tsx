"use client";

import { useLanguage } from "@/providers/LanguageProvider";

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`rounded-full px-2 py-0.5 text-[11px] transition sm:px-2.5 sm:py-1 sm:text-xs ${
          locale === "en"
            ? "bg-black text-white shadow-xs"
            : "text-slate-600 hover:text-black"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("bn")}
        className={`rounded-full px-2 py-0.5 text-[11px] transition sm:px-2.5 sm:py-1 sm:text-xs ${
          locale === "bn"
            ? "bg-black text-white shadow-xs"
            : "text-slate-600 hover:text-black"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
