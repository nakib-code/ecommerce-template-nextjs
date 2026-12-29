"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, Gift, ShoppingCart, Truck, Zap } from "lucide-react";
import { toast } from "sonner";

import { formatBDT } from "@/lib/currency";
import type { SerializedComboPackage } from "@/lib/combo-settings";
import { useLanguage } from "@/providers/LanguageProvider";
import { useCartStore } from "@/store/useCartStore";
import type { IProduct } from "@/types";

interface CuratedComboGridProps {
  packages: SerializedComboPackage[];
}

export default function CuratedComboGrid({ packages }: CuratedComboGridProps) {
  const router = useRouter();
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const addManyToCart = useCartStore((state) => state.addManyToCart);

  if (packages.length === 0) return null;

  const handleAddPackage = (pkg: SerializedComboPackage, goToCheckout: boolean) => {
    if (!pkg.inStock) {
      toast.error(
        isBn
          ? "এই কম্বো প্যাকেজের কিছু প্রোডাক্ট বর্তমানে স্টকে নেই"
          : "Some items in this combo are currently out of stock"
      );
      return;
    }

    const totalRegular = pkg.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const ratio =
      totalRegular > 0 && pkg.comboPrice > 0 && pkg.comboPrice < totalRegular
        ? pkg.comboPrice / totalRegular
        : 1;

    const entries = pkg.items.map((item) => {
      const discountedUnit = Math.max(1, Math.round(item.price * ratio));
      const productLike: IProduct = {
        _id: item.productId,
        title: item.title,
        description: "",
        price: discountedUnit,
        category: "Combo",
        stock: item.stock,
        images: item.image ? [{ url: item.image, publicId: "" }] : [],
        ratings: 0,
        soldCount: 0,
        isFeatured: false,
        isFlashSale: false,
      };
      return {
        product: productLike,
        quantity: item.quantity,
      };
    });

    const result = addManyToCart(entries);
    if (result.addedUnits <= 0) {
      toast.error(isBn ? "কার্টে যোগ করা যায়নি" : "Could not add combo to cart");
      return;
    }

    toast.success(
      isBn
        ? `"${pkg.title}" কার্টে যোগ হয়েছে!`
        : `"${pkg.title}" added to cart!`
    );

    if (goToCheckout) {
      router.push("/checkout");
    }
  };

  return (
    <section className="mb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] text-[#F59E0B]">
            <Gift className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl">
              {isBn ? "রেডি কম্বো প্যাকেজ" : "Ready-Made Combo Packages"}
            </h2>
            <p className="text-xs text-slate-500">
              {isBn
                ? "এক ক্লিকেই জনপ্রিয় কম্বো প্যাকেজ অর্ডার করুন এবং বেশি সেভ করুন"
                : "Order curated value bundles in 1 click and save more"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => (
          <div
            key={pkg._id}
            className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-slate-300 hover:shadow-md"
          >
            {/* Image + Badges */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
              {pkg.image ? (
                <Image
                  src={pkg.image}
                  alt={pkg.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-300">
                  <Gift className="h-12 w-12" />
                </div>
              )}

              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <span className="rounded-md bg-[#0F172A] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                  {pkg.badge}
                </span>
                {pkg.savingsPercent > 0 && (
                  <span className="rounded-md bg-[#F59E0B] px-2 py-1 text-[11px] font-extrabold text-[#0F172A] shadow-sm">
                    {isBn
                      ? `${pkg.savingsPercent}% ছাড়`
                      : `${pkg.savingsPercent}% OFF`}
                  </span>
                )}
              </div>

              {pkg.freeDelivery && (
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white shadow-sm">
                  <Truck className="h-3.5 w-3.5" />
                  {isBn ? "ফ্রি ডেলিভারি" : "Free Delivery"}
                </span>
              )}
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col p-4">
              <h3 className="text-base font-bold text-[#0F172A]">{pkg.title}</h3>
              {pkg.subtitle && (
                <p className="mt-0.5 text-xs text-slate-500">{pkg.subtitle}</p>
              )}

              {/* Included items */}
              <div className="mt-3 space-y-1 rounded-lg bg-slate-50 p-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {isBn ? "প্যাকেজে যা থাকছে:" : "Includes:"}
                </p>
                {pkg.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between gap-2 text-xs text-slate-700"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span className="truncate font-medium">{item.title}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-slate-500">
                      ×{item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price & Savings */}
              <div className="mt-auto pt-4">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-extrabold text-[#0F172A]">
                      {formatBDT(pkg.comboPrice)}
                    </span>
                    {pkg.regularPrice > pkg.comboPrice && (
                      <span className="text-xs font-medium text-slate-400 line-through">
                        {formatBDT(pkg.regularPrice)}
                      </span>
                    )}
                  </div>
                  {pkg.savings > 0 && (
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                      {isBn
                        ? `সেভ ${formatBDT(pkg.savings)}`
                        : `Save ${formatBDT(pkg.savings)}`}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!pkg.inStock}
                    onClick={() => handleAddPackage(pkg, true)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    <Zap className="h-3.5 w-3.5 text-[#F59E0B]" />
                    {pkg.inStock
                      ? isBn
                        ? "অর্ডার করুন"
                        : "Order Now"
                      : isBn
                        ? "স্টক শেষ"
                        : "Out of Stock"}
                  </button>
                  <button
                    type="button"
                    disabled={!pkg.inStock}
                    onClick={() => handleAddPackage(pkg, false)}
                    className="flex h-9 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0F172A] transition hover:border-[#0F172A] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    title={isBn ? "কার্টে যোগ করুন" : "Add to Cart"}
                    aria-label={isBn ? "কার্টে যোগ করুন" : "Add to Cart"}
                  >
                    <ShoppingCart className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
