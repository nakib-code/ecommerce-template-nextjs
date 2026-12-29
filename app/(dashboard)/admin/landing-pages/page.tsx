"use client";

import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Copy, ExternalLink, Plus, Rocket, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface ProductOption {
  _id: string;
  title: string;
  price: number;
}

interface LandingPageRow {
  _id: string;
  slug: string;
  headline: string;
  themeColor: string;
  isActive: boolean;
  product?: {
    title: string;
    price: number;
  };
}

export default function AdminLandingPagesPage() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [pages, setPages] = useState<LandingPageRow[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [productId, setProductId] = useState("");
  const [headline, setHeadline] = useState("");
  const [subheadline, setSubheadline] = useState("");
  const [slug, setSlug] = useState("");
  const [themeColor, setThemeColor] = useState("slate");
  const [benefitsText, setBenefitsText] = useState(
    "১০০% প্রিমিয়াম কোয়ালিটি গ্যারান্টি\nসারাদেশে দ্রুত ক্যাশ অন ডেলিভারি\nডেলিভারি ম্যানের সামনে দেখে নেওয়ার সুবিধা"
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [lpRes, prodRes] = await Promise.all([
        fetch("/api/admin/landing-pages", { cache: "no-store" }),
        fetch("/api/products?limit=24", { cache: "no-store" }),
      ]);
      const lpJson = await lpRes.json();
      const prodJson = await prodRes.json();

      if (lpRes.ok && lpJson.success) {
        setPages(lpJson.data || []);
      }
      if (prodRes.ok && prodJson.success) {
        const list = prodJson.data || prodJson.products || [];
        setProducts(list);
        if (list.length > 0 && !productId) {
          setProductId(list[0]._id);
        }
      }
    } catch {
      toast.error("Failed to load landing pages");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      toast.error(isBn ? "আগে একটি প্রোডাক্ট যোগ করুন" : "Please add a product first");
      return;
    }

    setSubmitting(true);
    try {
      const benefits = benefitsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/landing-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          headline,
          subheadline,
          slug,
          themeColor,
          benefits,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to create landing page");
      }

      toast.success(
        isBn
          ? `ল্যান্ডিং পেজ "/lp/${json.data.slug}" তৈরি হয়েছে!`
          : `Landing page "/lp/${json.data.slug}" created!`
      );
      setHeadline("");
      setSubheadline("");
      setSlug("");
      await loadData();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create landing page"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyLink = (lpSlug: string) => {
    const url = `${window.location.origin}/lp/${lpSlug}`;
    navigator.clipboard.writeText(url);
    toast.success(isBn ? "লিংক কপি হয়েছে!" : "Landing page link copied!");
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/landing-pages/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      toast.success(isBn ? "ল্যান্ডিং পেজ ডিলিট হয়েছে" : "Landing page deleted");
      setPages((prev) => prev.filter((p) => p._id !== id));
    } catch {
      toast.error("Failed to delete landing page");
    }
  };

  return (
    <div className="space-y-5">
      {/* Dark Navy Top Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-fuchsia-600 text-white">
            <Rocket className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "ল্যান্ডিং পেজ ও অ্যাড ফানেল" : "Landing Pages & Ad Funnels"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "ফেসবুক বা টিকটক অ্যাডের জন্য ৩-টিয়ার কম্বো প্যাকেজসহ সিঙ্গেল প্রোডাক্ট ল্যান্ডিং পেজ তৈরি করুন।"
                : "Create distraction-free single-product landing pages with 3-tier combo packages and 1-step COD checkout."}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs sm:text-sm">
          <Rocket className="h-4 w-4 text-fuchsia-400" />
          <span className="text-slate-300">
            {isBn ? "মোট ফানেল" : "Active Funnels"}
          </span>
          <span className="font-bold text-white">{pages.length}</span>
        </div>
      </div>

      {/* 2-Column Form + Live Theme Preview */}
      <form onSubmit={handleCreate} className="grid gap-5 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:col-span-8">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            {isBn ? "প্রোডাক্ট সিলেক্ট করুন" : "Select Product"}
          </label>
          <select
            required
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          >
            {products.length === 0 ? (
              <option value="">
                {isBn
                  ? "কোনো প্রোডাক্ট নেই — আগে প্রোডাক্ট যোগ করুন"
                  : "No products found — add a product first"}
              </option>
            ) : (
              products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} ({formatBDT(p.price)})
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            {isBn ? "URL স্লাগ (যেমন: eid-panjabi)" : "URL Slug (e.g. eid-panjabi)"}
          </label>
          <input
            type="text"
            required
            placeholder="eid-panjabi"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            {isBn ? "অফার হেডলাইন" : "Offer Headline"}
          </label>
          <input
            type="text"
            required
            placeholder={
              isBn
                ? "ঈদ স্পেশাল প্রিমিয়াম কটন পাঞ্জাবি — সীমিত সময়ের অফার!"
                : "Eid Special Cotton Panjabi — Limited Time Offer!"
            }
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            {isBn ? "সাব-হেডলাইন (ঐচ্ছিক)" : "Subheadline (Optional)"}
          </label>
          <input
            type="text"
            placeholder={
              isBn
                ? "২ বা ৩ পিস কম্বো নিলেই থাকছে বিশাল ডিসকাউন্ট"
                : "Save more on 2-pack or 3-pack combo bundles"
            }
            value={subheadline}
            onChange={(e) => setSubheadline(e.target.value)}
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            {isBn ? "থিম কালার" : "Theme Color"}
          </label>
          <select
            value={themeColor}
            onChange={(e) => setThemeColor(e.target.value)}
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="slate">{isBn ? "লাক্সারি ব্ল্যাক" : "Luxury Black (Slate)"}</option>
            <option value="emerald">{isBn ? "অর্গানিক গ্রিন" : "Organic Green (Emerald)"}</option>
            <option value="rose">{isBn ? "ফ্ল্যাশ অফার রেড" : "Flash Offer Red (Rose)"}</option>
            <option value="amber">{isBn ? "ফেস্টিভ গোল্ড" : "Festive Gold (Amber)"}</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            {isBn ? "মূল সুবিধাসমূহ (প্রতি লাইনে ১টি)" : "Key Benefits (One per line)"}
          </label>
          <textarea
            rows={3}
            value={benefitsText}
            onChange={(e) => setBenefitsText(e.target.value)}
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={submitting || products.length === 0}
            className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {submitting
              ? isBn
                ? "তৈরি হচ্ছে..."
                : "Creating..."
              : isBn
                ? "ল্যান্ডিং পেজ তৈরি করুন"
                : "Create Landing Page"}
          </button>
        </div>
        </div>

        {/* Live Funnel Theme Preview (4 cols) */}
        <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 lg:col-span-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {isBn ? "লাইভ থিম প্রিভিউ" : "Live Theme Preview"}
            </p>

            <div
              className={`mt-3 rounded-lg p-5 text-white ${
                themeColor === "emerald"
                  ? "bg-emerald-900"
                  : themeColor === "rose"
                    ? "bg-rose-900"
                    : themeColor === "amber"
                      ? "bg-amber-900"
                      : "bg-[#0F172A]"
              }`}
            >
              <span className="inline-block rounded bg-white/15 px-2 py-0.5 text-[10px] font-bold">
                {isBn ? "স্পেশাল অফার" : "SPECIAL OFFER"}
              </span>
              <h3 className="mt-2.5 text-base font-extrabold leading-snug">
                {headline.trim() ||
                  (isBn
                    ? "আপনার অফার হেডলাইন এখানে দেখাবে"
                    : "Your Offer Headline Here")}
              </h3>
              <p className="mt-1.5 text-xs text-white/75">
                {subheadline.trim() ||
                  (isBn
                    ? "৩-টিয়ার কম্বো প্যাকেজ + ১-ক্লিক COD চেকআউট"
                    : "3-tier combo packages + 1-step COD checkout")}
              </p>
              <div className="mt-4 inline-block rounded-md bg-white px-3 py-1.5 text-xs font-bold text-slate-950">
                {isBn ? "অর্ডার করুন ↓" : "Order Now ↓"}
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            URL:{" "}
            <span className="font-mono font-semibold text-indigo-600">
              /lp/{slug.trim() || "your-slug"}
            </span>
          </p>
        </div>
      </form>

      {/* Created Landing Pages List */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b px-5 py-3.5">
          <Rocket className="h-4 w-4 text-fuchsia-600" />
          <h2 className="text-sm font-bold text-slate-950 sm:text-base">
            {isBn ? "অ্যাক্টিভ ল্যান্ডিং পেজ" : "Active Landing Pages"} ({pages.length})
          </h2>
        </div>

        <div className="divide-y">
          {loading ? (
            <DeliveryTruckLoader compact />
          ) : pages.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-10 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-fuchsia-50 text-fuchsia-600">
                <Rocket className="h-5 w-5" />
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {isBn
                  ? "এখনো কোনো ল্যান্ডিং পেজ তৈরি হয়নি।"
                  : "No landing pages yet. Create your first ad funnel above!"}
              </p>
            </div>
          ) : (
            pages.map((lp) => (
              <div
                key={lp._id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-900">{lp.headline}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    URL:{" "}
                    <span className="font-mono font-semibold text-indigo-600">
                      /lp/{lp.slug}
                    </span>
                    {lp.product ? ` • ${lp.product.title}` : ""}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyLink(lp.slug)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {isBn ? "কপি" : "Copy"}
                  </button>
                  <Link
                    href={`/lp/${lp.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {isBn ? "ওপেন" : "Open"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleDelete(lp._id)}
                    aria-label="Delete landing page"
                    className="inline-flex items-center justify-center rounded-md border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
