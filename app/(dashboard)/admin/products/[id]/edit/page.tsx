"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Package,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";
import ProductVariantsEditor, {
  type VariantDraft,
} from "@/components/admin/ProductVariantsEditor";
import { useSingleProduct, useUpdateProduct } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { normalizeProductPlacement } from "@/lib/product-placement";
import { useLanguage } from "@/providers/LanguageProvider";
import type { IProduct, IProductImage, ProductPlacement } from "@/types";

const MAX_IMAGES = 5;

interface EditProductFormProps {
  id: string;
  product: IProduct;
}

function EditProductForm({ id, product }: EditProductFormProps) {
  const router = useRouter();
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const updateProduct = useUpdateProduct();
  const { data: categories = [] } = useCategories();

  const [form, setForm] = useState({
    title: product.title || "",
    description: product.description || "",
    category: product.category || "",
    price: Number.isFinite(Number(product.price)) ? String(product.price) : "",
    costPrice:
      product.costPrice !== undefined && product.costPrice !== null
        ? String(product.costPrice)
        : "",
    stock: Number.isFinite(Number(product.stock)) ? String(product.stock) : "",
    placement: normalizeProductPlacement(product.placement) as ProductPlacement,
    comboPrice:
      product.comboPrice !== undefined && product.comboPrice !== null
        ? String(product.comboPrice)
        : "",
  });

  const [images, setImages] = useState<File[]>([]);
  const [objectUrls, setObjectUrls] = useState<string[]>([]);
  const [variants, setVariants] = useState<VariantDraft[]>(() =>
    Array.isArray(product.variants)
      ? product.variants.map((v, idx) => ({
          sku: v.sku || `VAR-${idx + 1}`,
          size: v.size || "",
          color: v.color || "",
          ...(typeof v.price === "number" ? { price: v.price } : {}),
          stock: Number(v.stock) || 0,
        }))
      : []
  );

  const existingImageUrls = (product.images ?? []).map(
    (img: IProductImage) => img.url
  );
  const previewImages = objectUrls.length > 0 ? objectUrls : existingImageUrls;

  useEffect(() => {
    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [objectUrls]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const selected = files.slice(0, MAX_IMAGES);
    if (files.length > MAX_IMAGES) {
      toast.info(
        isBn
          ? `সর্বোচ্চ ${MAX_IMAGES}টি ছবি দেওয়া যাবে।`
          : `You can upload up to ${MAX_IMAGES} images.`
      );
    }

    const nextUrls = selected.map((file) => URL.createObjectURL(file));
    setImages(selected);
    setObjectUrls(nextUrls);
  };

  const handleClearNewImages = () => {
    setImages([]);
    setObjectUrls([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const title = form.title.trim();
    const description = form.description.trim();
    const category = form.category.trim();
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!title || !description || !category) {
      toast.error(
        isBn ? "সব প্রয়োজনীয় তথ্য পূরণ করুন।" : "Please fill in all required fields."
      );
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      toast.error(isBn ? "সঠিক দাম দিন।" : "Please enter a valid price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      toast.error(isBn ? "সঠিক স্টক সংখ্যা দিন।" : "Please enter a valid stock.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("price", String(price));
    if (form.costPrice.trim() !== "") {
      formData.append("costPrice", form.costPrice.trim());
    }
    formData.append("stock", String(stock));
    formData.append("variants", JSON.stringify(variants));
    formData.append("placement", form.placement);

    if (form.placement === "combo" || form.placement === "both") {
      formData.append("comboPrice", form.comboPrice.trim());
    } else {
      formData.append("comboPrice", "");
    }

    images.forEach((image) => {
      formData.append("images", image);
    });

    updateProduct.mutate(
      { id, formData },
      {
        onSuccess: () => {
          toast.success(
            isBn ? "প্রোডাক্ট আপডেট হয়েছে!" : "Product updated successfully!"
          );
          router.push("/admin/products");
        },
        onError: (error) => {
          toast.error(
            error instanceof Error
              ? error.message
              : isBn
                ? "আপডেট করা যায়নি"
                : "Failed to update product"
          );
        },
      }
    );
  };

  return (
    <div className="space-y-5">
      {/* Dark Navy Header Banner (Matches Create Product) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-600 text-white">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "প্রোডাক্ট এডিট করুন" : "Edit Product"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "প্রোডাক্টের তথ্য, দাম, স্টক, ভ্যারিয়েন্ট ও ছবি আপডেট করুন।"
                : "Update product details, pricing, stock, variants, and images."}
            </p>
          </div>
        </div>

        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {isBn ? "সব প্রোডাক্ট" : "Back to Products"}
        </Link>
      </div>

      {/* 2-Column Modern Form */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-5 lg:grid-cols-12 lg:items-start"
      >
        {/* LEFT: Details + Pricing + Placement + Variants */}
        <div className="space-y-5 rounded-lg border border-slate-200 bg-white p-5 lg:col-span-7 xl:col-span-8">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="title"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                {isBn ? "প্রোডাক্টের নাম *" : "Product Title *"}
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={form.title}
                onChange={handleChange}
                required
                disabled={updateProduct.isPending}
                className="h-10 w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 text-sm outline-none transition focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                {isBn ? "বিস্তারিত বিবরণ *" : "Description *"}
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                required
                disabled={updateProduct.isPending}
                className="w-full rounded-md border border-slate-200 bg-slate-50/70 p-3 text-sm outline-none transition focus:border-[#0F172A] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <label
                  htmlFor="category"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  {isBn ? "ক্যাটাগরি *" : "Category *"}
                </label>
                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  disabled={updateProduct.isPending}
                  className="h-10 w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 text-sm outline-none focus:border-[#0F172A] focus:bg-white"
                >
                  <option value="">
                    {isBn ? "ক্যাটাগরি বেছে নিন" : "Select category"}
                  </option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="price"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  {isBn ? "বিক্রয় মূল্য (৳) *" : "Price (BDT) *"}
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min="1"
                  step="any"
                  value={form.price}
                  onChange={handleChange}
                  required
                  disabled={updateProduct.isPending}
                  className="h-10 w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 text-sm outline-none focus:border-[#0F172A] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="costPrice"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  {isBn ? "কেনা দাম (৳)" : "Cost Price (৳)"}
                </label>
                <input
                  id="costPrice"
                  name="costPrice"
                  type="number"
                  min="0"
                  step="any"
                  value={form.costPrice}
                  onChange={handleChange}
                  placeholder="750"
                  disabled={updateProduct.isPending}
                  className="h-10 w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 text-sm outline-none focus:border-[#0F172A] focus:bg-white"
                />
                {Number(form.price) > 0 && Number(form.costPrice) > 0 && (
                  <p
                    className={`mt-1 text-[10px] font-bold ${
                      Number(form.price) - Number(form.costPrice) >= 0
                        ? "text-emerald-600"
                        : "text-rose-600"
                    }`}
                  >
                    {isBn ? "লাভ:" : "Profit:"} ৳
                    {Math.round(Number(form.price) - Number(form.costPrice))}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="stock"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  {isBn ? "স্টক সংখ্যা *" : "Stock Quantity *"}
                </label>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  required
                  disabled={updateProduct.isPending}
                  className="h-10 w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 text-sm outline-none focus:border-[#0F172A] focus:bg-white"
                />
              </div>
            </div>

            {/* Placement + Optional Combo Price */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="placement"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  {isBn ? "কোথায় দেখাবে?" : "Store Placement"}
                </label>
                <select
                  id="placement"
                  name="placement"
                  value={form.placement}
                  onChange={handleChange}
                  disabled={updateProduct.isPending}
                  className="h-10 w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 text-sm outline-none focus:border-[#0F172A] focus:bg-white"
                >
                  <option value="main">
                    {isBn ? "শুধু মেইন স্টোর" : "Main Store Only"}
                  </option>
                  <option value="combo">
                    {isBn ? "শুধু কম্বো অফার" : "Combo Builder Only"}
                  </option>
                  <option value="both">
                    {isBn ? "মেইন স্টোর + কম্বো উভয়ে" : "Both Main & Combo"}
                  </option>
                </select>
              </div>

              {(form.placement === "combo" || form.placement === "both") && (
                <div>
                  <label
                    htmlFor="comboPrice"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    {isBn ? "কম্বো স্পেশাল দাম (৳)" : "Combo Price (BDT)"}
                  </label>
                  <input
                    id="comboPrice"
                    name="comboPrice"
                    type="number"
                    min="0"
                    step="any"
                    value={form.comboPrice}
                    onChange={handleChange}
                    placeholder={isBn ? "অপশনাল" : "Optional"}
                    disabled={updateProduct.isPending}
                    className="h-10 w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 text-sm outline-none focus:border-[#0F172A] focus:bg-white"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Optional Size / Color / Weight Variants */}
          <ProductVariantsEditor
            variants={variants}
            onChange={setVariants}
            defaultStock={Number(form.stock) || 10}
          />
        </div>

        {/* RIGHT: Images + Save Button */}
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 lg:col-span-5 xl:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#0F172A]">
              {isBn ? "প্রোডাক্টের ছবি" : "Product Images"}
            </h2>
            {images.length > 0 && (
              <button
                type="button"
                onClick={handleClearNewImages}
                className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {isBn ? "নতুন ছবি বাতিল" : "Reset"}
              </button>
            )}
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center transition hover:border-[#0F172A]">
            <ImagePlus className="h-6 w-6 text-slate-500" />
            <span className="mt-2 text-xs font-bold text-[#0F172A]">
              {isBn
                ? "নতুন ছবি বদলাতে ক্লিক করুন (সর্বোচ্চ ৫টি)"
                : "Click to replace images (max 5)"}
            </span>
            <span className="mt-0.5 text-[11px] text-slate-500">
              {isBn
                ? "নতুন ছবি না দিলে আগের ছবিই থাকবে"
                : "Leave empty to keep current images"}
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              disabled={updateProduct.isPending}
              className="hidden"
            />
          </label>

          {previewImages.length > 0 && (
            <div className="grid grid-cols-3 gap-2.5">
              {previewImages.map((src, idx) => (
                <div
                  key={`${src}-${idx}`}
                  className="relative aspect-square overflow-hidden rounded-md border border-slate-200 bg-slate-50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`Product ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={updateProduct.isPending}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#0F172A] text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {updateProduct.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {updateProduct.isPending
              ? isBn
                ? "আপডেট হচ্ছে..."
                : "Updating..."
              : isBn
                ? "পরিবর্তন সেভ করুন"
                : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function EditProductPage() {
  const params = useParams();
  const id = params.id as string;

  const { data: product, isLoading, isError } = useSingleProduct(id);

  if (isLoading) {
    return <DeliveryTruckLoader compact />;
  }

  if (isError || !product) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        Failed to load product details. Please verify the product ID and try
        again.
      </div>
    );
  }

  return <EditProductForm id={id} product={product} />;
}
