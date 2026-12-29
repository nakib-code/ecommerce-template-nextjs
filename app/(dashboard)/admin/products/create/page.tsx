"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Package,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import {
  PRODUCT_PLACEMENT_LABELS,
  PRODUCT_PLACEMENTS,
} from "@/lib/product-placement";
import { useLanguage } from "@/providers/LanguageProvider";
import ProductVariantsEditor, {
  type VariantDraft,
} from "@/components/admin/ProductVariantsEditor";
import type { ProductPlacement } from "@/types";

interface Category {
  _id: string;
  name: string;
  slug: string;
}

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export default function CreateProductPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("");
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [placement, setPlacement] = useState<ProductPlacement>("main");
  const [comboPrice, setComboPrice] = useState("");

  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const previewsRef = useRef<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);

  useEffect(() => {
    return () => {
      previewsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    async function fetchCategories() {
      try {
        setLoadingCategories(true);
        const res = await fetch("/api/categories", { cache: "no-store" });
        const json = await res.json();
        const list: Category[] = Array.isArray(json?.data) ? json.data : [];
        setCategories(list);
        const firstCategory = list[0];
        if (firstCategory) {
          setCategory(firstCategory.name);
        }
      } catch {
        toast.error("Failed to load categories");
      } finally {
        setLoadingCategories(false);
      }
    }
    void fetchCategories();
  }, []);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      toast.error(
        isBn
          ? `সর্বোচ্চ ${MAX_IMAGES}টি ছবি আপলোড করা যাবে।`
          : `Maximum ${MAX_IMAGES} images allowed.`
      );
      event.target.value = "";
      return;
    }

    const validFiles: File[] = [];
    for (const file of files.slice(0, remaining)) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        toast.error("Only JPG, PNG, WEBP, AVIF images are allowed.");
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error("Each image must be smaller than 5MB.");
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      setImages((prev) => [...prev, ...validFiles]);
      setPreviews((prev) => [
        ...prev,
        ...validFiles.map((f) => URL.createObjectURL(f)),
      ]);
    }
    event.target.value = "";
  };

  const removeImage = (index: number) => {
    const target = previews[index];
    if (target) URL.revokeObjectURL(target);
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim() || !description.trim() || !price || !category || !stock) {
      toast.error(
        isBn ? "সবগুলো প্রয়োজনীয় ঘর পূরণ করুন।" : "Please fill in all required fields."
      );
      return;
    }

    if (images.length === 0) {
      toast.error(
        isBn ? "কমপক্ষে ১টি প্রোডাক্ট ছবি দিন।" : "Please upload at least 1 product image."
      );
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("price", price);
      if (costPrice.trim() !== "") {
        formData.append("costPrice", costPrice.trim());
      }
      formData.append("category", category);
      formData.append("stock", stock);
      if (variants.length > 0) {
        formData.append("variants", JSON.stringify(variants));
      }
      formData.append("placement", placement);

      if (
        (placement === "combo" || placement === "both") &&
        comboPrice.trim() !== ""
      ) {
        formData.append("comboPrice", comboPrice.trim());
      }

      images.forEach((img) => formData.append("images", img));

      const response = await fetch("/api/products", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Failed to create product"
        );
      }

      toast.success(
        isBn ? "প্রোডাক্ট সফলভাবে যোগ হয়েছে!" : "Product created successfully!"
      );
      previews.forEach((p) => URL.revokeObjectURL(p));
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create product"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const bnPlacements: Record<ProductPlacement, string> = {
    main: "মেইন স্টোর",
    combo: "শুধু কম্বো",
    both: "মেইন + কম্বো",
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Dark Navy Top Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-600 text-white">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "নতুন প্রোডাক্ট যোগ করুন" : "Add New Product"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "প্রোডাক্টের তথ্য, দাম, স্টক এবং ছবি দিয়ে স্টোরে পাবলিশ করুন।"
                : "Enter product details, pricing, stock, and images to publish."}
            </p>
          </div>
        </div>

        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          {isBn ? "সব প্রোডাক্ট" : "All Products"}
        </Link>
      </div>

      {/* Compact 2-Column Layout */}
      <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-12">
        {/* Left: Product Details (7 cols) */}
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 lg:col-span-7">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              {isBn ? "প্রোডাক্টের নাম *" : "Product Title *"}
            </label>
            <input
              type="text"
              required
              placeholder={
                isBn ? "যেমন: প্রিমিয়াম কটন পাঞ্জাবি" : "e.g. Premium Cotton Panjabi"
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              {isBn ? "বিস্তারিত বিবরণ *" : "Description *"}
            </label>
            <textarea
              rows={3}
              required
              placeholder={
                isBn
                  ? "প্রোডাক্টের ফেব্রিক, সাইজ ও বিশেষত্ব লিখুন..."
                  : "Enter product details, materials, and highlights..."
              }
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                {isBn ? "বিক্রয় মূল্য (৳) *" : "Price (৳) *"}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="1200"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                {isBn ? "কেনা দাম (৳)" : "Cost Price (৳)"}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="750"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-[#0F172A] focus:bg-white"
              />
              {Number(price) > 0 && Number(costPrice) > 0 && (
                <p
                  className={`mt-1 text-[10px] font-bold ${
                    Number(price) - Number(costPrice) >= 0
                      ? "text-emerald-600"
                      : "text-rose-600"
                  }`}
                >
                  {isBn ? "লাভ:" : "Profit:"} ৳
                  {Math.round(Number(price) - Number(costPrice))}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                {isBn ? "স্টক পরিমাণ *" : "Stock *"}
              </label>
              <input
                type="number"
                min="0"
                required
                placeholder="20"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                {isBn ? "ক্যাটাগরি *" : "Category *"}
              </label>
              {loadingCategories ? (
                <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-400">
                  {isBn ? "লোড হচ্ছে..." : "Loading..."}
                </div>
              ) : categories.length === 0 ? (
                <Link
                  href="/admin/categories/create"
                  className="inline-flex w-full items-center justify-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {isBn ? "ক্যাটাগরি বানান" : "Add Category"}
                </Link>
              ) : (
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                >
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                {isBn ? "প্রোডাক্ট প্লেসমেন্ট" : "Product Placement"}
              </label>
              <select
                value={placement}
                onChange={(e) =>
                  setPlacement(e.target.value as ProductPlacement)
                }
                className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              >
                {PRODUCT_PLACEMENTS.map((opt) => (
                  <option key={opt} value={opt}>
                    {isBn ? bnPlacements[opt] : PRODUCT_PLACEMENT_LABELS[opt]}
                  </option>
                ))}
              </select>
            </div>

            {(placement === "combo" || placement === "both") && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isBn ? "কম্বো মূল্য (৳, ঐচ্ছিক)" : "Combo Price (৳, optional)"}
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="950"
                  value={comboPrice}
                  onChange={(e) => setComboPrice(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            )}
          </div>

          {/* Optional Size / Color / Weight Variants (Wide Left Column — Matches Edit Product) */}
          <ProductVariantsEditor
            variants={variants}
            onChange={setVariants}
            defaultStock={Number(stock) || 10}
          />
        </div>

        {/* Right: Product Images & Publish (5 cols) */}
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-950">
                {isBn ? "প্রোডাক্টের ছবি *" : "Product Images *"}
              </p>
              <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                {images.length} / {MAX_IMAGES}
              </span>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-indigo-200 bg-indigo-50/30 px-4 py-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/60">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-100 text-indigo-600">
                <ImagePlus className="h-5 w-5" />
              </div>
              <p className="mt-2 text-sm font-bold text-slate-800">
                {isBn ? "ছবি আপলোড করতে ক্লিক করুন" : "Click to upload images"}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                JPG, PNG, WEBP • Max 5MB ({MAX_IMAGES} max)
              </p>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            {previews.length > 0 && (
              <div className="grid grid-cols-3 gap-2.5">
                {previews.map((src, idx) => (
                  <div
                    key={src}
                    className="group relative aspect-square overflow-hidden rounded-md border border-slate-200 bg-slate-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Preview ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="Remove image"
                      className="absolute right-1 top-1 rounded bg-rose-600 p-1 text-white opacity-90 hover:bg-rose-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#0F172A] text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting
              ? isBn
                ? "সেভ হচ্ছে..."
                : "Publishing..."
              : isBn
                ? "প্রোডাক্ট সেভ করুন"
                : "Publish Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
