"use client";

import { useLanguage } from "@/providers/LanguageProvider";

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      className="inline-flex h-10 items-center rounded-lg border border-indigo-200/80 bg-indigo-50/70 p-1 text-xs font-bold"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`flex h-full items-center justify-center rounded-md px-2.5 text-xs font-bold transition ${
          locale === "en"
            ? "bg-[#4F46E5] text-white shadow-xs"
            : "text-slate-600 hover:text-indigo-700"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("bn")}
        className={`flex h-full items-center justify-center rounded-md px-2.5 text-xs font-bold transition ${
          locale === "bn"
            ? "bg-[#4F46E5] text-white shadow-xs"
            : "text-slate-600 hover:text-indigo-700"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
