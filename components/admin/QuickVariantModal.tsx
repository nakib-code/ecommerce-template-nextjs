"use client";

import { useState } from "react";
import { Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";

import ProductVariantsEditor, {
  type VariantDraft,
} from "@/components/admin/ProductVariantsEditor";
import { useLanguage } from "@/providers/LanguageProvider";
import type { IProduct } from "@/types";

interface QuickVariantModalProps {
  product: IProduct;
  onClose: () => void;
  onSaved: () => void;
}

export default function QuickVariantModal({
  product,
  onClose,
  onSaved,
}: QuickVariantModalProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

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
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!product._id) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("variants", JSON.stringify(variants));

      const res = await fetch(`/api/products/${product._id}`, {
        method: "PUT",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.message || "Failed to save variants");
      }

      toast.success(
        isBn ? "ভ্যারিয়েন্ট আপডেট হয়েছে!" : "Variants updated!"
      );
      onSaved();
      onClose();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : isBn
            ? "সেভ করা যায়নি"
            : "Failed to save variants"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b bg-[#0F172A] px-5 py-4 text-white">
          <div className="min-w-0">
            <h3 className="truncate text-base font-extrabold">
              {isBn ? "ভ্যারিয়েন্ট ম্যানেজ করুন" : "Manage Variants"}
            </h3>
            <p className="truncate text-xs text-slate-300">{product.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          <ProductVariantsEditor
            variants={variants}
            onChange={setVariants}
            defaultStock={Number(product.stock) || 10}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t bg-slate-50 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            {isBn ? "বাতিল" : "Cancel"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saving
              ? isBn
                ? "সেভ হচ্ছে..."
                : "Saving..."
              : isBn
                ? "ভ্যারিয়েন্ট সেভ করুন"
                : "Save Variants"}
          </button>
        </div>
      </div>
    </div>
  );
}
