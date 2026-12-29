"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ChangeEvent } from "react";
import {
  ExternalLink,
  FileText,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import {
  DEFAULT_ABOUT_CONTENT,
  type AboutPageContent,
} from "@/lib/about-defaults";
import { useLanguage } from "@/providers/LanguageProvider";

export default function AboutPageSettingsCard() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [form, setForm] = useState<AboutPageContent>(DEFAULT_ABOUT_CONTENT);
  const [editLang, setEditLang] = useState<"bn" | "en">("bn");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings/about")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) {
          setForm({ ...DEFAULT_ABOUT_CONTENT, ...json.data });
        }
      })
      .catch(() => {});
  }, []);

  const updateField = <K extends keyof AboutPageContent>(
    key: K,
    value: AboutPageContent[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      const url = json?.url || json?.data?.url || json?.secure_url;
      if (!res.ok || !url) throw new Error(json?.message || "Upload failed");
      updateField("imageUrl", url);
      toast.success(isBn ? "ছবি আপলোড হয়েছে" : "Image uploaded");
    } catch {
      toast.error(isBn ? "ছবি আপলোড করা যায়নি" : "Image upload failed");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings/about", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.message || "Save failed");
      }
      toast.success(
        isBn
          ? "আমাদের সম্পর্কে পেজ আপডেট হয়েছে!"
          : "About Us page updated successfully!"
      );
    } catch {
      toast.error(isBn ? "সেভ করা যায়নি" : "Failed to save About page");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#0F172A] sm:text-lg">
              {isBn
                ? "আমাদের সম্পর্কে (About Us) পেজ এডিটর"
                : "About Us Page Editor"}
            </h2>
            <p className="text-xs text-slate-500">
              {isBn
                ? "কোড ছাড়াই আপনার স্টোরের গল্প, লক্ষ্য, ছবি ও যোগাযোগের তথ্য এখান থেকে বদলান"
                : "Edit your store story, mission, banner photo, and contact info without code"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Edit Language Tabs */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setEditLang("bn")}
              className={`rounded-md px-2.5 py-1 transition ${
                editLang === "bn"
                  ? "bg-[#0F172A] text-white"
                  : "text-slate-600 hover:text-[#0F172A]"
              }`}
            >
              বাংলা কন্টেন্ট
            </button>
            <button
              type="button"
              onClick={() => setEditLang("en")}
              className={`rounded-md px-2.5 py-1 transition ${
                editLang === "en"
                  ? "bg-[#0F172A] text-white"
                  : "text-slate-600 hover:text-[#0F172A]"
              }`}
            >
              English
            </button>
          </div>

          <Link
            href="/about"
            target="_blank"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-[#0F172A] transition hover:border-[#0F172A]"
          >
            {isBn ? "পেজ দেখুন" : "View Page"}
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Hero & Story Content (switches between BN & EN tabs) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {editLang === "bn" ? "ব্যাচ / ট্যাগ (বাংলা)" : "Badge Text (EN)"}
            </label>
            <input
              type="text"
              value={editLang === "bn" ? form.badgeBn : form.badgeEn}
              onChange={(e) =>
                updateField(
                  editLang === "bn" ? "badgeBn" : "badgeEn",
                  e.target.value
                )
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {editLang === "bn"
                ? "মূল শিরোনাম / হেডলাইন (বাংলা)"
                : "Main Headline (EN)"}
            </label>
            <input
              type="text"
              value={editLang === "bn" ? form.headlineBn : form.headlineEn}
              onChange={(e) =>
                updateField(
                  editLang === "bn" ? "headlineBn" : "headlineEn",
                  e.target.value
                )
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {editLang === "bn"
                ? "সংক্ষিপ্ত পরিচিতি (বাংলা)"
                : "Short Subtitle (EN)"}
            </label>
            <textarea
              rows={2}
              value={editLang === "bn" ? form.subtitleBn : form.subtitleEn}
              onChange={(e) =>
                updateField(
                  editLang === "bn" ? "subtitleBn" : "subtitleEn",
                  e.target.value
                )
              }
              className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {editLang === "bn"
                ? "আমাদের গল্পের শিরোনাম (বাংলা)"
                : "Our Story Title (EN)"}
            </label>
            <input
              type="text"
              value={editLang === "bn" ? form.storyTitleBn : form.storyTitleEn}
              onChange={(e) =>
                updateField(
                  editLang === "bn" ? "storyTitleBn" : "storyTitleEn",
                  e.target.value
                )
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {editLang === "bn"
                ? "আমাদের গল্প বিস্তারিত (বাংলা)"
                : "Our Story Details (EN)"}
            </label>
            <textarea
              rows={3}
              value={editLang === "bn" ? form.storyBodyBn : form.storyBodyEn}
              onChange={(e) =>
                updateField(
                  editLang === "bn" ? "storyBodyBn" : "storyBodyEn",
                  e.target.value
                )
              }
              className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {editLang === "bn" ? "আমাদের লক্ষ্য (Mission)" : "Our Mission (EN)"}
            </label>
            <textarea
              rows={2}
              value={editLang === "bn" ? form.missionBn : form.missionEn}
              onChange={(e) =>
                updateField(
                  editLang === "bn" ? "missionBn" : "missionEn",
                  e.target.value
                )
              }
              className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {editLang === "bn" ? "আমাদের ভিশন (Vision)" : "Our Vision (EN)"}
            </label>
            <textarea
              rows={2}
              value={editLang === "bn" ? form.visionBn : form.visionEn}
              onChange={(e) =>
                updateField(
                  editLang === "bn" ? "visionBn" : "visionEn",
                  e.target.value
                )
              }
              className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>
        </div>

        {/* Store Photo / Banner (Optional) */}
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                {isBn
                  ? "স্টোর / টিমের ছবি (অপশনাল)"
                  : "Store / Team Banner Photo (Optional)"}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {isBn
                  ? "ছবি না দিলে সুন্দর ব্র্যান্ড স্ট্যাটস কার্ড দেখাবে।"
                  : "Leave blank to display the sleek brand stats card."}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-[#0F172A] transition hover:border-[#0F172A]">
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5" />
                )}
                {isBn ? "ছবি আপলোড করুন" : "Upload Photo"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>

              {form.imageUrl && (
                <button
                  type="button"
                  onClick={() => updateField("imageUrl", "")}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-600 hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {form.imageUrl && (
            <div className="relative mt-3 h-36 w-full max-w-sm overflow-hidden rounded-lg border border-slate-200 bg-white">
              <Image
                src={form.imageUrl}
                alt="About preview"
                fill
                sizes="384px"
                className="object-cover"
              />
            </div>
          )}
        </div>

        {/* Stats & Contact Info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {isBn ? "সন্তুষ্ট কাস্টমার সংখ্যা" : "Happy Customers Stat"}
            </label>
            <input
              type="text"
              value={form.happyCustomers}
              onChange={(e) => updateField("happyCustomers", e.target.value)}
              placeholder="5,000+"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {isBn ? "ডেলিভারি জেলা" : "Districts Covered"}
            </label>
            <input
              type="text"
              value={form.deliveryDistricts}
              onChange={(e) => updateField("deliveryDistricts", e.target.value)}
              placeholder="64"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {isBn ? "ফোন নম্বর" : "Contact Phone"}
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {isBn ? "ইমেইল" : "Contact Email"}
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {editLang === "bn" ? "ঠিকানা (বাংলা)" : "Store Address (EN)"}
            </label>
            <input
              type="text"
              value={editLang === "bn" ? form.addressBn : form.addressEn}
              onChange={(e) =>
                updateField(
                  editLang === "bn" ? "addressBn" : "addressEn",
                  e.target.value
                )
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              {editLang === "bn" ? "সময়সূচি (বাংলা)" : "Business Hours (EN)"}
            </label>
            <input
              type="text"
              value={
                editLang === "bn" ? form.businessHoursBn : form.businessHoursEn
              }
              onChange={(e) =>
                updateField(
                  editLang === "bn" ? "businessHoursBn" : "businessHoursEn",
                  e.target.value
                )
              }
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60 sm:w-auto"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving
            ? isBn
              ? "সেভ হচ্ছে..."
              : "Saving..."
            : isBn
              ? "আমাদের সম্পর্কে সেভ করুন"
              : "Save About Page"}
        </button>
      </form>
    </section>
  );
}
