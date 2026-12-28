"use client";

import { useEffect, useState } from "react";
import { ImageIcon, Tags } from "lucide-react";
import { toast } from "sonner";

import { useLanguage } from "@/providers/LanguageProvider";

type DisplayMode = "with-image" | "text-only";

export default function CategoryDisplayModeToggle() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [mode, setMode] = useState<DisplayMode>("with-image");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/categories/display-mode", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json?.data?.categoryDisplayMode) {
          setMode(json.data.categoryDisplayMode);
        }
      })
      .catch(() => {});
  }, []);

  const handleSwitch = async (next: DisplayMode) => {
    if (next === mode || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/categories/display-mode", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryDisplayMode: next }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to update mode");
      }
      setMode(next);
      toast.success(
        next === "text-only"
          ? isBn
            ? "হোমপেজে এখন সব ক্যাটাগরি ছবি ছাড়া (শুধু নাম) দেখাবে!"
            : "Homepage categories switched to Text-Only mode!"
          : isBn
            ? "হোমপেজে এখন সব ক্যাটাগরি ছবিসহ দেখাবে!"
            : "Homepage categories switched to With-Image mode!"
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update mode"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
      <div>
        <p className="text-sm font-bold text-slate-950">
          {isBn ? "হোমপেজ ক্যাটাগরি ডিসপ্লে মোড" : "Homepage Category Display Mode"}
        </p>
        <p className="text-xs text-slate-500">
          {isBn
            ? "সব ক্যাটাগরি একই রকম দেখাবে — ছবিসহ অথবা ছবি ছাড়া শুধু নাম।"
            : "All homepage categories will render uniformly in the selected style."}
        </p>
      </div>

      <div className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-1">
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSwitch("with-image")}
          className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition ${
            mode === "with-image"
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:text-black"
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          {isBn ? "ছবিসহ" : "With Image"}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSwitch("text-only")}
          className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition ${
            mode === "text-only"
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:text-black"
          }`}
        >
          <Tags className="h-3.5 w-3.5" />
          {isBn ? "ছবি ছাড়া (শুধু নাম)" : "Text Only"}
        </button>
      </div>
    </div>
  );
}
