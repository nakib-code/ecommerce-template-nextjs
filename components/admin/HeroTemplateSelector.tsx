"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Columns2,
  GalleryHorizontal,
  Info,
  LayoutGrid,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { useLanguage } from "@/providers/LanguageProvider";

type HeroTemplate = "carousel" | "split" | "bento";

export default function HeroTemplateSelector() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [active, setActive] = useState<HeroTemplate>("carousel");
  const [guideModalFor, setGuideModalFor] = useState<HeroTemplate | null>(null);
  const [saving, setSaving] = useState<HeroTemplate | null>(null);

  useEffect(() => {
    fetch("/api/admin/hero/template", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json?.data?.heroTemplate) {
          setActive(json.data.heroTemplate);
        }
      })
      .catch(() => {});
  }, []);

  const handleSelect = async (next: HeroTemplate) => {
    if (next === active || saving) return;
    setSaving(next);
    try {
      const res = await fetch("/api/admin/hero/template", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ heroTemplate: next }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to update template");
      }
      setActive(next);
      toast.success(
        isBn
          ? "হিরো ডিজাইন টেমপ্লেট আপডেট হয়েছে!"
          : "Hero layout template updated!"
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update template"
      );
    } finally {
      setSaving(null);
    }
  };

  const options: Array<{
    id: HeroTemplate;
    icon: typeof GalleryHorizontal;
    title: string;
    desc: string;
    recommendedSize: string;
    minBanners: string;
    steps: string[];
  }> = [
    {
      id: "carousel",
      icon: GalleryHorizontal,
      title: isBn ? "ফুল-উইডথ স্লাইডার" : "Full-Width Slider",
      desc: isBn
        ? "বড় ব্যানার ও ফ্যাশন স্টোরের জন্য ক্লাসিক স্লাইডার"
        : "Classic full-bleed banner carousel",
      recommendedSize: "1920 × 650 px (Landscape)",
      minBanners: isBn ? "১ থেকে ৪টি ব্যানার" : "1 to 4 active banners",
      steps: isBn
        ? [
            "চওড়া (Landscape) হাই-কোয়ালিটি ব্যানার ছবি আপলোড করুন।",
            "ছবির একদম নিচের অংশে লেখা রাখবেন না, কারণ ওখানে বাটন থাকবে।",
            "একাধিক অফার থাকলে ২–৪টি ব্যানার দিন — প্রতি ৫ সেকেন্ডে অটো স্লাইড হবে।",
          ]
        : [
            "Upload wide landscape banners (1920×650 px) for crisp full-width display.",
            "Avoid placing text at the very bottom where action buttons sit.",
            "Add 2–4 active banners to enable smooth 5-second auto-sliding.",
          ],
    },
    {
      id: "split",
      icon: Columns2,
      title: isBn ? "স্প্লিট মডার্ন" : "Split Modern",
      desc: isBn
        ? "বামে হেডলাইন ও বাটন, ডানে প্রোডাক্ট ব্যানার"
        : "Editorial text left, framed image right",
      recommendedSize: "1200 × 750 px (16:10)",
      minBanners: isBn ? "১ম অ্যাক্টিভ ব্যানারটি দেখাবে" : "Uses your 1st active banner",
      steps: isBn
        ? [
            "১ম ব্যানারের 'Primary Button Text'-এ আপনার মেইন অফারের ছোট হেডলাইন দিন।",
            "ডান পাশে দেখানোর জন্য পরিষ্কার প্রোডাক্ট বা মডেলের ছবি আপলোড করুন।",
            "সেকেন্ডারি বাটনে 'কম্বো অফার' বা 'সব প্রোডাক্ট' লিংক দিয়ে দিন।",
          ]
        : [
            "Your 1st active banner's Primary Button Text becomes the bold left headline.",
            "Upload a clean product/lifestyle photo (1200×750 px) for the right frame.",
            "Set Secondary Button Link to /combo or /products for a second CTA.",
          ],
    },
    {
      id: "bento",
      icon: LayoutGrid,
      title: isBn ? "বেন্টো গ্রিড" : "Bento Showcase",
      desc: isBn
        ? "বামে মেইন স্লাইডার + ডানে ২টি মিনি অফার কার্ড"
        : "Main slider + 2 side promo cards",
      recommendedSize: isBn
        ? "মেইন: 1200×600 px • সাইড: 600×400 px"
        : "Main: 1200×600 px • Side: 600×400 px",
      minBanners: isBn ? "সেরা লুকের জন্য কমপক্ষে ৩টি ব্যানার" : "Best with 3+ active banners",
      steps: isBn
        ? [
            "কমপক্ষে ৩টি অ্যাক্টিভ ব্যানার যোগ করুন (১মটি বড় স্লাইডারে, ২য় ও ৩য়টি ডানের ২টি কার্ডে দেখাবে)।",
            "২য় ব্যানারে 'ফ্ল্যাশ সেল' ও ৩য় ব্যানারে 'কম্বো অফার'-এর ছবি ও লিংক দিন।",
            "ডানের ২টি কার্ডে লেখা ছোট রাখলে মোবাইল ও ল্যাপটপ দুই জায়গাতেই দারুণ দেখাবে।",
          ]
        : [
            "Add at least 3 active banners: Banner #1 runs in the main slider, #2 and #3 fill the 2 right-side cards.",
            "Use Banner #2 for Flash Sales and Banner #3 for Combo Bundles.",
            "Keep button labels short (2–3 words) so the side cards look super clean.",
          ],
    },
  ];

  const modalGuide = guideModalFor
    ? options.find((o) => o.id === guideModalFor) ?? null
    : null;

  return (
    <>
      <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <div>
          <h2 className="text-base font-bold text-slate-950">
            {isBn ? "হিরো ডিজাইন টেমপ্লেট বেছে নিন" : "Choose Hero Layout Template"}
          </h2>
          <p className="text-xs text-slate-500">
            {isBn
              ? "যেকোনো টেমপ্লেটে ক্লিক করে চালু করুন এবং লাল গাইডলাইন বাটনে ক্লিক করে ভিজ্যুয়াল সাজানোর নিয়ম দেখুন।"
              : "Click a template to activate it, or click the red Guide button to see the visual layout blueprint."}
          </p>
        </div>

        {/* 3 Template Cards */}
        <div className="grid gap-3 sm:grid-cols-3">
          {options.map((opt) => {
            const Icon = opt.icon;
            const isSelected = active === opt.id;
            return (
              <div
                key={opt.id}
                className={`flex flex-col justify-between rounded-lg border-2 p-4 transition ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-50/40"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  disabled={saving !== null}
                  onClick={() => void handleSelect(opt.id)}
                  className="flex items-start justify-between gap-3 text-left"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-950">
                        {opt.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">{opt.desc}</p>
                    </div>
                  </div>

                  {isSelected && (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-indigo-600 text-white">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </button>

                {/* Red Alert / Guide Button */}
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                  <span className="text-[11px] font-medium text-slate-500">
                    {opt.minBanners}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGuideModalFor(opt.id)}
                    className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-rose-700"
                  >
                    <AlertCircle className="h-3 w-3" />
                    {isBn ? "গাইডলাইন" : "Guide"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Visual Guideline Modal */}
      {modalGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between bg-[#0F172A] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded bg-rose-600 text-white">
                  <Info className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold sm:text-base">
                    {modalGuide.title} — {isBn ? "সাজানোর গাইডলাইন" : "Visual Guide"}
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    {isBn ? "সাজেস্টেড সাইজ:" : "Best Size:"}{" "}
                    {modalGuide.recommendedSize}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setGuideModalFor(null)}
                aria-label="Close guide"
                className="rounded-md p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {/* Visual Wireframe Layout Diagram */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {isBn ? "হোমপেজে যেভাবে দেখাবে (লেআউট ম্যাপ)" : "Visual Layout Map"}
                </p>

                {modalGuide.id === "carousel" && (
                  <div className="flex h-28 flex-col items-center justify-end rounded-md bg-indigo-950 p-3 text-white">
                    <span className="text-xs font-bold">
                      {isBn ? "ব্যানার #১–#৪ (ফুল-উইডথ স্লাইডার)" : "Banner #1–#4 (Full-Width Slider)"}
                    </span>
                    <div className="mt-2 flex gap-2">
                      <span className="rounded bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-950">
                        Primary CTA
                      </span>
                      <span className="rounded border border-white/40 px-2.5 py-0.5 text-[10px]">
                        Secondary CTA
                      </span>
                    </div>
                  </div>
                )}

                {modalGuide.id === "split" && (
                  <div className="grid h-28 grid-cols-12 gap-2">
                    <div className="col-span-5 flex flex-col justify-center rounded-md border border-slate-200 bg-white p-3">
                      <span className="h-2 w-12 rounded bg-indigo-200" />
                      <span className="mt-2 text-xs font-extrabold text-slate-900">
                        {isBn ? "অফার হেডলাইন" : "Offer Headline"}
                      </span>
                      <span className="mt-2 inline-block w-fit rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                        CTA Button
                      </span>
                    </div>
                    <div className="col-span-7 flex items-center justify-center rounded-md bg-indigo-950 text-xs font-bold text-white">
                      {isBn ? "ব্যানার #১ ছবি (1200×750)" : "Banner #1 Image (1200×750)"}
                    </div>
                  </div>
                )}

                {modalGuide.id === "bento" && (
                  <div className="grid h-32 grid-cols-12 gap-2">
                    <div className="col-span-8 flex items-center justify-center rounded-md bg-indigo-950 text-xs font-bold text-white">
                      {isBn ? "ব্যানার #১ — মেইন স্লাইডার" : "Banner #1 — Main Slider"}
                    </div>
                    <div className="col-span-4 grid grid-rows-2 gap-2">
                      <div className="flex items-center justify-center rounded-md bg-emerald-800 text-[11px] font-bold text-white">
                        {isBn ? "ব্যানার #২ (অফার)" : "Banner #2 (Top)"}
                      </div>
                      <div className="flex items-center justify-center rounded-md bg-rose-800 text-[11px] font-bold text-white">
                        {isBn ? "ব্যানার #৩ (কম্বো)" : "Banner #3 (Bottom)"}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Step-by-Step Checklist */}
              <ul className="space-y-2">
                {modalGuide.steps.map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-2.5 rounded-md border border-slate-100 bg-slate-50/70 p-2.5 text-xs font-medium text-slate-800 sm:text-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong className="mr-1 text-slate-950">
                        {index + 1}.
                      </strong>
                      {step}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2 border-t pt-3">
                <button
                  type="button"
                  onClick={() => setGuideModalFor(null)}
                  className="rounded-md border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {isBn ? "বন্ধ করুন" : "Close"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleSelect(modalGuide.id);
                    setGuideModalFor(null);
                  }}
                  className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  {active === modalGuide.id
                    ? isBn
                      ? "এটি চালু আছে ✓"
                      : "Currently Active ✓"
                    : isBn
                      ? "এই টেমপ্লেট চালু করুন"
                      : "Use This Template"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
