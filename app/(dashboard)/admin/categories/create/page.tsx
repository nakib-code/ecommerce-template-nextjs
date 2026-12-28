"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Sparkles,
  Tags,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { useLanguage } from "@/providers/LanguageProvider";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function CreateCategoryPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [mode, setMode] = useState<"with-image" | "text-only">("with-image");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleNameChange = (value: string) => {
    setName(value);
    const generatedSlug = value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    setSlug(generatedSlug || `cat-${Date.now().toString(36)}`);
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error(isBn ? "সঠিক ইমেজ সিলেক্ট করুন।" : "Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error(isBn ? "ইমেজ ৫MB-এর ছোট হতে হবে।" : "Image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    if (preview) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(URL.createObjectURL(file));
    event.target.value = "";
  };

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error(isBn ? "ক্যাটাগরির নাম দিন।" : "Category name is required.");
      return;
    }

    if (mode === "with-image" && !image) {
      toast.error(isBn ? "একটি ক্যাটাগরি ইমেজ দিন।" : "Please select a category image.");
      return;
    }

    const finalSlug =
      slug.trim() || `cat-${Date.now().toString(36)}`;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("slug", finalSlug);
      formData.append("description", name.trim());
      if (mode === "with-image" && image) {
        formData.append("image", image);
      }

      const response = await fetch("/api/categories", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Failed to create category");
      }

      toast.success(
        isBn ? "ক্যাটাগরি সফলভাবে তৈরি হয়েছে!" : "Category created successfully!"
      );
      router.push("/admin/categories");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create category"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Dark Navy Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-600 text-white">
            <Tags className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold sm:text-xl">
              {isBn ? "নতুন ক্যাটাগরি যোগ করুন" : "Add New Category"}
            </h1>
            <p className="text-xs text-slate-300">
              {isBn
                ? "শুধু নাম ও ছবি দিন — বাকি সব অটোমেটিক সেট হয়ে যাবে।"
                : "Just add a name & image — slug is generated automatically."}
            </p>
          </div>
        </div>

        <Link
          href="/admin/categories"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isBn ? "সব ক্যাটাগরি" : "All Categories"}
        </Link>
      </div>

      {/* Compact 2-Column Form + Live Preview */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-5 lg:grid-cols-12"
      >
        {/* Left: Simple Form (8 cols) */}
        <div className="space-y-5 rounded-lg border border-slate-200 bg-white p-5 lg:col-span-8">
          {/* 2-Mode Selector: With Image vs Text Only */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">
              {isBn ? "ক্যাটাগরির ধরন বেছে নিন" : "Choose Category Style"}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode("with-image")}
                className={`flex items-center justify-center gap-2 rounded-md border-2 px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                  mode === "with-image"
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                <ImagePlus className="h-4 w-4" />
                {isBn ? "ছবিসহ ক্যাটাগরি" : "With Image"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("text-only");
                  removeImage();
                }}
                className={`flex items-center justify-center gap-2 rounded-md border-2 px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                  mode === "text-only"
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                <Tags className="h-4 w-4" />
                {isBn ? "ছবি ছাড়া (শুধু নাম)" : "Without Image (Text Only)"}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="cat-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              {isBn ? "ক্যাটাগরির নাম *" : "Category Name *"}
            </label>
            <input
              id="cat-name"
              type="text"
              required
              placeholder={isBn ? "যেমন: পাঞ্জাবি, টি-শার্ট, জুতা..." : "e.g. Panjabi, T-Shirt, Shoes..."}
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
            />
            {slug && (
              <p className="mt-1.5 text-xs text-slate-500">
                URL:{" "}
                <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono font-semibold text-indigo-700">
                  /category/{slug}
                </span>
              </p>
            )}
          </div>

          {/* Compact Image Upload (Only when mode === "with-image") */}
          {mode === "with-image" && (
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                {isBn ? "ক্যাটাগরি ছবি / আইকন *" : "Category Image / Icon *"}
              </label>

            {preview ? (
              <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/40 p-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview}
                    alt="Preview"
                    className="h-14 w-14 rounded-xl bg-white object-contain p-1.5 shadow-xs"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {image?.name}
                    </p>
                    <p className="text-[11px] text-emerald-600 font-medium">
                      {isBn ? "আপলোডের জন্য প্রস্তুত" : "Ready to upload"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeImage}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {isBn ? "মুছুন" : "Remove"}
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 px-4 py-7 text-center transition hover:border-indigo-400 hover:bg-indigo-50/60">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                  <ImagePlus className="h-5 w-5" />
                </div>
                <p className="mt-2.5 text-sm font-bold text-slate-800">
                  {isBn ? "ছবি আপলোড করতে ক্লিক করুন" : "Click to upload image"}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  PNG, JPG, WEBP • Max 5MB
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting
              ? isBn
                ? "তৈরি হচ্ছে..."
                : "Creating..."
              : isBn
                ? "ক্যাটাগরি সেভ করুন"
                : "Create Category"}
          </button>
        </div>

        {/* Right: Live Storefront Card Preview (4 cols) */}
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50/70 p-5 text-center lg:col-span-4">
          <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-700">
            {isBn ? "হোমপেজ প্রিভিউ" : "Live Card Preview"}
          </span>

          {mode === "with-image" ? (
            <div className="mt-5 flex w-32 flex-col items-center gap-2 rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg bg-slate-100 p-2">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview}
                    alt="Category preview"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-sm font-bold text-slate-400">
                    {(name.trim() || "CA").slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <span className="line-clamp-1 w-full text-xs font-bold text-slate-800">
                {name.trim() || (isBn ? "ক্যাটাগরির নাম" : "Category Name")}
              </span>
            </div>
          ) : (
            <div className="mt-5 inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-900 shadow-xs">
              <Tags className="h-4 w-4 text-indigo-600" />
              <span>{name.trim() || (isBn ? "ক্যাটাগরির নাম" : "Category Name")}</span>
            </div>
          )}

          <p className="mt-4 text-xs text-slate-500">
            {isBn
              ? "হোমপেজে কাস্টমারদের সামনে ঠিক এভাবেই দেখাবে।"
              : "This is how it will appear on your storefront."}
          </p>
        </div>
      </form>
    </div>
  );
}
