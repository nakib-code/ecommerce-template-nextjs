"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Layers,
  Minus,
  Plus,
  ShoppingCart,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { resolveColorHex } from "@/components/admin/ProductVariantsEditor";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/currency";
import { trackAddToCart } from "@/lib/marketing/tracker";
import { getMaxOrderableQuantity } from "@/lib/order-validation";
import { useLanguage } from "@/providers/LanguageProvider";
import { useCartStore } from "@/store/useCartStore";
import type { IProduct } from "@/types";

interface ProductDetailsActionsProps {
  product: IProduct;
  activePrice?: number;
}

export default function ProductDetailsActions({
  product,
  activePrice,
}: ProductDetailsActionsProps) {
  const router = useRouter();
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const variants = useMemo(
    () => (Array.isArray(product.variants) ? product.variants : []),
    [product.variants]
  );
  const hasVariants = variants.length > 0;

  // Pick first in-stock variant by default (or first variant)
  const defaultVariantIdx = useMemo(() => {
    if (!hasVariants) return -1;
    const inStockIdx = variants.findIndex((v) => Number(v.stock ?? 0) > 0);
    return inStockIdx >= 0 ? inStockIdx : 0;
  }, [hasVariants, variants]);

  const [selectedVariantIdx, setSelectedVariantIdx] =
    useState<number>(defaultVariantIdx);

  const selectedVariant =
    hasVariants && selectedVariantIdx >= 0
      ? variants[selectedVariantIdx] ?? null
      : null;

  const uniqueSizes = useMemo(
    () =>
      Array.from(
        new Set(variants.map((v) => (v.size || "").trim()).filter(Boolean))
      ),
    [variants]
  );

  const uniqueColors = useMemo(
    () =>
      Array.from(
        new Set(variants.map((v) => (v.color || "").trim()).filter(Boolean))
      ),
    [variants]
  );

  const basePrice =
    typeof activePrice === "number" &&
    Number.isFinite(activePrice) &&
    activePrice > 0
      ? activePrice
      : Number(product.price) || 0;

  const unitPrice =
    selectedVariant &&
    typeof selectedVariant.price === "number" &&
    selectedVariant.price > 0
      ? selectedVariant.price
      : basePrice;

  const availableStock = selectedVariant
    ? Number(selectedVariant.stock ?? 0)
    : Number(product.stock ?? 0);

  const [quantity, setQuantity] = useState(1);

  const addToCart = useCartStore((state) => state.addToCart);

  const maxOrderable = getMaxOrderableQuantity(availableStock);

  const handleSelectSize = (size: string) => {
    const currentColor = selectedVariant?.color?.trim() || "";
    const exact = variants.findIndex(
      (v) =>
        (v.size || "").trim() === size &&
        (!currentColor || (v.color || "").trim() === currentColor)
    );
    const fallback = variants.findIndex((v) => (v.size || "").trim() === size);
    const nextIdx = exact >= 0 ? exact : fallback;
    if (nextIdx >= 0) {
      setSelectedVariantIdx(nextIdx);
      setQuantity(1);
    }
  };

  const handleSelectColor = (color: string) => {
    const currentSize = selectedVariant?.size?.trim() || "";
    const exact = variants.findIndex(
      (v) =>
        (v.color || "").trim() === color &&
        (!currentSize || (v.size || "").trim() === currentSize)
    );
    const fallback = variants.findIndex(
      (v) => (v.color || "").trim() === color
    );
    const nextIdx = exact >= 0 ? exact : fallback;
    if (nextIdx >= 0) {
      setSelectedVariantIdx(nextIdx);
      setQuantity(1);
    }
  };

  const getProductForCart = (): IProduct => {
    if (!selectedVariant) return product;
    const parts = [selectedVariant.size, selectedVariant.color]
      .map((s) => (s || "").trim())
      .filter(Boolean);
    const label = parts.join(" · ");
    return {
      ...product,
      title: label ? `${product.title} (${label})` : product.title,
      price: unitPrice,
      stock: availableStock,
    };
  };

  const increaseQuantity = () => {
    if (quantity < maxOrderable) {
      setQuantity((prev) => prev + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (product.placement === "combo") {
      toast.info(
        isBn
          ? "এই প্রোডাক্টটি শুধুমাত্র কম্বো অফারের সাথে অর্ডার করা যাবে।"
          : "This product is only available as part of a 3+ item combo."
      );
      return;
    }

    if (availableStock <= 0) {
      toast.error(
        isBn ? "এই অপশনটি বর্তমানে স্টকে নেই" : "This option is out of stock"
      );
      return;
    }

    const cartProduct = getProductForCart();
    const result = addToCart(cartProduct, quantity);
    const addedCount = result.addedQuantity ?? (result.added ? 1 : 0);

    if (!result.added || addedCount === 0) {
      toast.error(
        result.reason === "max_stock"
          ? isBn
            ? "সর্বোচ্চ স্টক ইতিমধ্যেই কার্টে যোগ করা আছে"
            : "Maximum available quantity already in cart"
          : isBn
            ? "কার্টে যোগ করা যায়নি"
            : "Unable to add product to cart"
      );
      return;
    }

    if (product._id) {
      trackAddToCart({
        item_id: product._id,
        item_name: cartProduct.title,
        item_category: product.category,
        price: unitPrice,
        quantity: addedCount,
      });
    }

    toast.success(
      isBn
        ? `${cartProduct.title} কার্টে যোগ হয়েছে`
        : `${cartProduct.title} added to cart`
    );
  };

  const handleBuyNow = () => {
    if (product.placement === "combo") {
      router.push("/combo");
      return;
    }

    if (availableStock <= 0) {
      toast.error(
        isBn ? "এই অপশনটি বর্তমানে স্টকে নেই" : "This option is out of stock"
      );
      return;
    }

    const cartProduct = getProductForCart();
    const result = addToCart(cartProduct, quantity);
    const addedCount = result.addedQuantity ?? (result.added ? 1 : 0);

    if (!result.added && result.reason !== "max_stock") {
      toast.error(isBn ? "কার্টে যোগ করা যায়নি" : "Unable to add to cart");
      return;
    }

    if (addedCount > 0 && product._id) {
      trackAddToCart({
        item_id: product._id,
        item_name: cartProduct.title,
        item_category: product.category,
        price: unitPrice,
        quantity: addedCount,
      });
    }

    router.push("/checkout");
  };

  if (product.placement === "combo") {
    return (
      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-amber-400">
            <Layers className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-amber-950">
              {isBn ? "কম্বো এক্সক্লুসিভ প্রোডাক্ট" : "Combo Exclusive Product"}
            </p>
            <p className="mt-1 text-xs leading-5 text-amber-900">
              {isBn
                ? "কম্বো হলে কমপক্ষে ৩টি প্রোডাক্ট নিন। কম্বো বিল্ডার থেকে আরও ২টি পণ্যের সাথে অর্ডার করুন।"
                : "Select this item with 2 or more other items on the Combo Builder."}
            </p>
          </div>
        </div>

        <Button
          asChild
          size="lg"
          className="mt-4 w-full rounded-lg bg-[#0F172A] text-white hover:bg-slate-800"
        >
          <Link href="/combo">
            {isBn ? "কম্বো তৈরি করুন" : "Build Your Combo"}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-5">
      {/* ================= SMART VARIANT SELECTOR ================= */}
      {hasVariants && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
          {/* Size / Weight Selector */}
          {uniqueSizes.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-700">
                <span>{isBn ? "সাইজ / ওজন নির্বাচন করুন" : "Select Size / Weight"}</span>
                {selectedVariant?.size && (
                  <span className="text-[#0F172A]">{selectedVariant.size}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {uniqueSizes.map((sz) => {
                  const isSelected = selectedVariant?.size?.trim() === sz;
                  const sizeStock = variants
                    .filter((v) => (v.size || "").trim() === sz)
                    .reduce((sum, v) => sum + Number(v.stock ?? 0), 0);
                  const out = sizeStock <= 0;

                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={out}
                      onClick={() => handleSelectSize(sz)}
                      className={`min-w-11 rounded-lg border px-3 py-2 text-xs font-bold transition ${
                        isSelected
                          ? "border-[#0F172A] bg-[#0F172A] text-white"
                          : out
                            ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 line-through"
                            : "border-slate-200 bg-white text-[#0F172A] hover:border-[#0F172A]"
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Color Swatch Selector */}
          {uniqueColors.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-700">
                <span>{isBn ? "কালার নির্বাচন করুন" : "Select Color"}</span>
                {selectedVariant?.color && (
                  <span className="text-[#0F172A]">{selectedVariant.color}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {uniqueColors.map((col) => {
                  const isSelected = selectedVariant?.color?.trim() === col;
                  const hex = resolveColorHex(col);
                  return (
                    <button
                      key={col}
                      type="button"
                      onClick={() => handleSelectColor(col)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition ${
                        isSelected
                          ? "border-[#0F172A] bg-[#0F172A] text-white"
                          : "border-slate-200 bg-white text-[#0F172A] hover:border-[#0F172A]"
                      }`}
                    >
                      {hex && (
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-slate-300"
                          style={{ backgroundColor: hex }}
                        />
                      )}
                      {col}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Variant Stock Status */}
          <p className="text-xs font-semibold text-slate-500">
            {availableStock > 0 ? (
              <span className="text-emerald-700">
                {isBn
                  ? `স্টকে আছে (${availableStock} পিস)`
                  : `In Stock (${availableStock} available)`}
              </span>
            ) : (
              <span className="text-rose-600">
                {isBn ? "এই অপশনটি স্টক শেষ" : "Selected option is out of stock"}
              </span>
            )}
          </p>
        </div>
      )}

      {/* ================= QUANTITY ================= */}
      {availableStock > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            {isBn ? "পরিমাণ" : "Quantity"}
          </p>

          <div className="flex w-fit items-center rounded-lg border border-slate-200 bg-white">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Decrease quantity"
              onClick={decreaseQuantity}
              disabled={quantity <= 1}
            >
              <Minus className="h-4 w-4" />
            </Button>

            <span className="w-12 text-center text-sm font-bold text-[#0F172A]">
              {quantity}
            </span>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Increase quantity"
              onClick={increaseQuantity}
              disabled={quantity >= maxOrderable}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ================= TOTAL ================= */}
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
        <span className="text-sm font-semibold text-slate-500">
          {isBn ? "মোট মূল্য" : "Total"}
        </span>

        <span className="text-xl font-black text-[#0F172A]">
          {formatBDT(unitPrice * quantity)}
        </span>
      </div>

      {/* ================= ACTIONS ================= */}
      {availableStock <= 0 ? (
        <Button disabled size="lg" className="h-12 w-full rounded-lg">
          <ShoppingCart className="mr-2 h-5 w-5" />
          {isBn ? "স্টক শেষ" : "Out of Stock"}
        </Button>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={handleAddToCart}
            className="h-12 rounded-lg border-slate-300 font-bold text-[#0F172A] hover:border-[#0F172A]"
          >
            <ShoppingCart className="mr-2 h-5 w-5" />
            {isBn ? "কার্টে যোগ করুন" : "Add to Cart"}
          </Button>

          <Button
            type="button"
            size="lg"
            onClick={handleBuyNow}
            className="h-12 rounded-lg bg-[#0F172A] font-bold text-white hover:bg-slate-800"
          >
            <Zap className="mr-2 h-5 w-5" />
            {isBn ? "এখনই অর্ডার করুন" : "Order Now"}
          </Button>
        </div>
      )}
    </div>
  );
}
