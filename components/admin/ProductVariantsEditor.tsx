"use client";

import { Plus, SlidersHorizontal, Trash2 } from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

export interface VariantDraft {
  sku: string;
  size: string;
  color: string;
  price?: number;
  stock: number;
}

interface ProductVariantsEditorProps {
  variants: VariantDraft[];
  onChange: (next: VariantDraft[]) => void;
  defaultStock?: number;
}

const COLOR_MAP: Record<string, string> = {
  black: "#0F172A",
  white: "#FFFFFF",
  navy: "#1E3A8A",
  blue: "#2563EB",
  red: "#DC2626",
  maroon: "#7F1D1D",
  green: "#16A34A",
  olive: "#4D7C0F",
  yellow: "#EAB308",
  amber: "#D97706",
  orange: "#EA580C",
  pink: "#EC4899",
  purple: "#7C3AED",
  gray: "#64748B",
  grey: "#64748B",
  brown: "#78350F",
  beige: "#D6C7B2",
  cream: "#FEF3C7",
};

export function resolveColorHex(colorName: string): string | null {
  const key = colorName.trim().toLowerCase();
  if (!key) return null;
  if (/^#[0-9a-f]{3,6}$/i.test(key)) return key;
  return COLOR_MAP[key] || null;
}

function makeSku(size: string, color: string, index: number): string {
  const s = size.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  const c = color.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  const base = [s, c].filter(Boolean).join("-") || `VAR`;
  return `${base}-${index + 1}`;
}

export default function ProductVariantsEditor({
  variants,
  onChange,
  defaultStock = 10,
}: ProductVariantsEditorProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const enabled = variants.length > 0;

  const applyPreset = (sizes: string[]) => {
    const next: VariantDraft[] = sizes.map((sz, idx) => ({
      sku: makeSku(sz, "", idx),
      size: sz,
      color: "",
      stock: defaultStock,
    }));
    onChange(next);
  };

  const addEmptyRow = () => {
    const idx = variants.length;
    onChange([
      ...variants,
      {
        sku: makeSku("", "", idx),
        size: "",
        color: "",
        stock: defaultStock,
      },
    ]);
  };

  const updateRow = (index: number, patch: Partial<VariantDraft>) => {
    const next = variants.map((row, i) => {
      if (i !== index) return row;
      const merged = { ...row, ...patch };
      return {
        ...merged,
        sku: makeSku(merged.size, merged.color, i),
      };
    });
    onChange(next);
  };

  const removeRow = (index: number) => {
    onChange(variants.filter((_, i) => i !== index));
  };

  const applyColorQuickAdd = (colorName: string) => {
    // If there is a row with empty color, fill the first empty one; otherwise add a new row with this color
    const emptyIdx = variants.findIndex((v) => !v.color.trim());
    if (emptyIdx >= 0) {
      updateRow(emptyIdx, { color: colorName });
      return;
    }
    const idx = variants.length;
    onChange([
      ...variants,
      {
        sku: makeSku("", colorName, idx),
        size: "",
        color: colorName,
        stock: defaultStock,
      },
    ]);
  };

  const QUICK_COLORS = [
    { name: "Black", hex: "#0F172A" },
    { name: "White", hex: "#FFFFFF" },
    { name: "Navy", hex: "#1E3A8A" },
    { name: "Red", hex: "#DC2626" },
    { name: "Maroon", hex: "#7F1D1D" },
    { name: "Green", hex: "#16A34A" },
    { name: "Olive", hex: "#4D7C0F" },
    { name: "Blue", hex: "#2563EB" },
    { name: "Yellow", hex: "#EAB308" },
    { name: "Pink", hex: "#EC4899" },
    { name: "Gray", hex: "#64748B" },
    { name: "Brown", hex: "#78350F" },
  ];

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0F172A] text-amber-400">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#0F172A]">
              {isBn
                ? "সাইজ / কালার / ওজন ভ্যারিয়েন্ট (অপশনাল)"
                : "Size / Color / Weight Variants (Optional)"}
            </p>
            <p className="text-[11px] text-slate-500">
              {isBn
                ? "যে প্রোডাক্টের সাইজ/কালার নেই, সেটায় এটা বন্ধ রাখুন।"
                : "Keep OFF for simple products without sizes or colors."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (enabled) {
              onChange([]);
            } else {
              addEmptyRow();
            }
          }}
          className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
            enabled
              ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
              : "bg-[#0F172A] text-white hover:bg-slate-800"
          }`}
        >
          {enabled
            ? isBn
              ? "ভ্যারিয়েন্ট বন্ধ করুন"
              : "Disable Variants"
            : isBn
              ? "+ ভ্যারিয়েন্ট চালু করুন"
              : "+ Enable Variants"}
        </button>
      </div>

      {enabled && (
        <div className="mt-4 space-y-3">
          {/* 1-Click Bangladesh Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500">
              {isBn ? "কুইক প্রিসেট:" : "Quick Presets:"}
            </span>
            <button
              type="button"
              onClick={() => applyPreset(["M", "L", "XL", "XXL"])}
              className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#0F172A]"
            >
              {isBn ? "জামা (M–XXL)" : "Apparel (M–XXL)"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(["38", "40", "42", "44", "46"])}
              className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#0F172A]"
            >
              {isBn ? "পাঞ্জাবি (38–46)" : "Panjabi (38–46)"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(["40", "41", "42", "43", "44"])}
              className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#0F172A]"
            >
              {isBn ? "জুতা (40–44)" : "Shoes (40–44)"}
            </button>
            <button
              type="button"
              onClick={() => applyPreset(["250g", "500g", "1kg"])}
              className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#0F172A]"
            >
              {isBn ? "ওজন (250g–1kg)" : "Weight (250g–1kg)"}
            </button>
          </div>

          {/* 1-Click Quick Color Swatches */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500">
              {isBn ? "কুইক কালার:" : "Quick Colors:"}
            </span>
            {QUICK_COLORS.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => applyColorQuickAdd(c.name)}
                className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#0F172A]"
              >
                <span
                  className="h-3 w-3 rounded-full border border-slate-300"
                  style={{ backgroundColor: c.hex }}
                />
                {c.name}
              </button>
            ))}
          </div>

          {/* Variant Rows */}
          <div className="space-y-2">
            {variants.map((row, idx) => {
              const hex = resolveColorHex(row.color);
              return (
                <div
                  key={idx}
                  className="grid grid-cols-12 items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5"
                >
                  <div className="col-span-4 sm:col-span-3">
                    <input
                      type="text"
                      value={row.size}
                      onChange={(e) => updateRow(idx, { size: e.target.value })}
                      placeholder={isBn ? "সাইজ/ওজন (M, 500g)" : "Size / Weight"}
                      className="h-9 w-full rounded-md border border-slate-200 px-2.5 text-xs outline-none focus:border-[#0F172A]"
                    />
                  </div>

                  <div className="relative col-span-4 sm:col-span-3">
                    {hex && (
                      <span
                        className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border border-slate-300"
                        style={{ backgroundColor: hex }}
                      />
                    )}
                    <input
                      type="text"
                      value={row.color}
                      onChange={(e) =>
                        updateRow(idx, { color: e.target.value })
                      }
                      placeholder={isBn ? "কালার (Black)" : "Color (Optional)"}
                      className={`h-9 w-full rounded-md border border-slate-200 pr-2.5 text-xs outline-none focus:border-[#0F172A] ${
                        hex ? "pl-7" : "pl-2.5"
                      }`}
                    />
                  </div>

                  <div className="col-span-2">
                    <input
                      type="number"
                      min={0}
                      value={row.stock}
                      onChange={(e) =>
                        updateRow(idx, {
                          stock: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      placeholder={isBn ? "স্টক" : "Stock"}
                      className="h-9 w-full rounded-md border border-slate-200 px-2 text-xs outline-none focus:border-[#0F172A]"
                    />
                  </div>

                  <div className="col-span-3 hidden sm:block">
                    <input
                      type="number"
                      min={0}
                      value={row.price ?? ""}
                      onChange={(e) =>
                        updateRow(idx, {
                          price:
                            e.target.value === ""
                              ? undefined
                              : Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      placeholder={isBn ? "আলাদা দাম (ঐচ্ছিক)" : "Price (Opt.)"}
                      className="h-9 w-full rounded-md border border-slate-200 px-2 text-xs outline-none focus:border-[#0F172A]"
                    />
                  </div>

                  <div className="col-span-2 flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      aria-label="Remove variant"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={addEmptyRow}
            className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#0F172A] hover:text-[#0F172A]"
          >
            <Plus className="h-3.5 w-3.5" />
            {isBn ? "আরেকটি ভ্যারিয়েন্ট যোগ করুন" : "Add Another Variant"}
          </button>
        </div>
      )}
    </div>
  );
}
