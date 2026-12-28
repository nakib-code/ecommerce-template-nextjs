"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Eye,
  ShoppingCart,
  Star,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { formatBDT } from "@/lib/currency";
import { getActiveFlashSalePricing } from "@/lib/flash-sale";
import { trackAddToCart } from "@/lib/marketing/tracker";
import { useCartHydrated, useCartStore } from "@/store/useCartStore";
import { useLanguage } from "@/providers/LanguageProvider";
import { IProduct } from "@/types";

interface ProductCardProps {
  product: IProduct;
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const hydrated = useCartHydrated();
  const addToCart = useCartStore(
    (state) => state.addToCart
  );

  const image = product.images?.[0]?.url || "";
  const hasStock = Number(product.stock ?? 0) > 0;
  const pricing = hydrated
    ? getActiveFlashSalePricing(product)
    : {
        isActive: false,
        regularPrice: Number(product.price) || 0,
        effectivePrice: Number(product.price) || 0,
        discountPercent: 0,
      };

  const rating = Number(product.ratings ?? 0);

  const handleAddToCart = () => {
    if (!hasStock) {
      toast.error("This product is currently out of stock");
      return;
    }

    const result = addToCart(product);

    if (!result.added) {
      toast.error(
        result.reason === "max_stock"
          ? "Maximum available quantity already in cart"
          : "Unable to add product to cart"
      );
      return;
    }

    if (product._id) {
      trackAddToCart({
        item_id: product._id,
        item_name: product.title,
        item_category: product.category,
        price: pricing.effectivePrice,
        quantity: 1,
      });
    }

    toast.success(
      `${product.title} added to cart`
    );
  };

  const handleBuyNow = () => {
    if (!hasStock) {
      toast.error("This product is currently out of stock");
      return;
    }

    const result = addToCart(product);

    if (!result.added && result.reason !== "max_stock") {
      toast.error("Unable to add product to cart");
      return;
    }

    if (result.added && product._id) {
      trackAddToCart({
        item_id: product._id,
        item_name: product.title,
        item_category: product.category,
        price: pricing.effectivePrice,
        quantity: 1,
      });
    }

    router.push("/checkout");
  };

  return (
    <article
      className="
        group relative flex flex-col overflow-hidden rounded-xl
        border border-slate-200/90 bg-white
        transition-all duration-300
        hover:-translate-y-0.5
        hover:border-indigo-300
        hover:shadow-lg
      "
    >
      {/* ================= IMAGE ================= */}
      <div className="relative overflow-hidden bg-slate-50">
        {/* Wishlist */}
        <button
          type="button"
          aria-label="Add to wishlist"
          onClick={() => {
            toast.success(
              "Wishlist feature coming soon"
            );
          }}
          className="
            absolute right-2 top-2 z-20
            flex h-8 w-8 items-center justify-center
            rounded-lg bg-white/90
            text-slate-600 shadow-xs
            backdrop-blur-sm
            transition-all duration-200
            hover:bg-rose-500
            hover:text-white
            sm:right-3 sm:top-3 sm:h-9 sm:w-9
          "
        >
          <Heart
            size={15}
            className="sm:h-4 sm:w-4"
          />
        </button>

        {/* Product Image */}
        <Link
          href={`/products/${product._id}`}
          className="block"
        >
          <div
            className="
              relative aspect-[4/3] w-full overflow-hidden
              sm:aspect-square
            "
          >
            {image ? (
              <Image
                src={image}
                alt={product.title}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                className="
                  object-cover
                  transition-transform duration-500
                  ease-out
                  group-hover:scale-105
                "
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-slate-100 text-xs font-medium text-slate-400">
                No Image Available
              </div>
            )}
          </div>
        </Link>

        {/* Quick View */}
        <div
          className="
            pointer-events-none absolute inset-x-0 bottom-0
            hidden justify-center
            bg-gradient-to-t from-black/40 to-transparent
            p-3 opacity-0
            transition-all duration-300
            sm:flex
            group-hover:opacity-100
          "
        >
          <div
            className="
              pointer-events-auto
              flex translate-y-3 items-center
              transition-transform duration-300
              group-hover:translate-y-0
            "
          >
            <Link
              href={`/products/${product._id}`}
              className="
                flex items-center gap-1.5
                rounded-lg bg-white
                px-3.5 py-2
                text-xs font-bold text-[#0F172A]
                shadow-md
                transition
                hover:bg-[#4F46E5] hover:text-white
              "
            >
              <Eye size={14} />
              Quick View
            </Link>
          </div>
        </div>
      </div>

      {/* ================= PRODUCT INFO ================= */}
      <div
        className="
          flex flex-1 flex-col justify-between gap-2 p-2.5
          sm:gap-3 sm:p-4
        "
      >
        <div className="space-y-1">
          {/* Category */}
          <p
            className="
              truncate
              text-[10px] font-bold uppercase
              tracking-wider
              text-indigo-600/80
              sm:text-[11px]
            "
          >
            {product.category || "General"}
          </p>

          {/* Title */}
          <Link href={`/products/${product._id}`}>
            <h3
              className="
                line-clamp-2
                min-h-[32px]
                text-xs font-bold leading-4
                text-[#0F172A]
                transition-colors duration-200
                group-hover:text-[#4F46E5]
                sm:min-h-[40px]
                sm:text-sm sm:leading-5
              "
            >
              {product.title}
            </h3>
          </Link>

          {/* Rating + Price */}
          <div className="flex flex-wrap items-center justify-between gap-1 pt-0.5">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span
                className={`text-sm font-black tracking-tight sm:text-lg ${
                  pricing.isActive ? "text-rose-600" : "text-[#0F172A]"
                }`}
              >
                {formatBDT(pricing.effectivePrice)}
              </span>

              {pricing.isActive && (
                <>
                  <span className="text-[10px] text-slate-400 line-through sm:text-xs">
                    {formatBDT(pricing.regularPrice)}
                  </span>

                  {pricing.discountPercent > 0 && (
                    <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-600 sm:text-[10px]">
                      -{pricing.discountPercent}%
                    </span>
                  )}
                </>
              )}
            </div>

            {rating > 0 && (
              <div className="flex items-center gap-0.5">
                <Star
                  size={12}
                  fill="currentColor"
                  className="text-amber-400"
                />
                <span className="text-[11px] font-semibold text-slate-700">
                  {rating.toFixed(1)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ================= SINGLE-ROW ACTION BUTTONS ================= */}
        <div className="flex items-center gap-1.5 pt-0.5">
          {/* Order Now */}
          <button
            type="button"
            disabled={!hasStock}
            onClick={handleBuyNow}
            className="
              flex h-9 flex-1 min-w-0 items-center
              justify-center gap-1
              rounded-lg
              bg-[#0F172A]
              px-2.5
              text-[11px] font-bold text-white
              transition-all duration-200
              hover:bg-[#4F46E5]
              active:scale-[0.98]
              disabled:cursor-not-allowed
              disabled:bg-slate-300
              disabled:text-slate-600
              sm:h-10
              sm:gap-1.5
              sm:px-3
              sm:text-xs
            "
          >
            <Zap size={13} className="shrink-0 sm:h-3.5 sm:w-3.5" />
            <span className="truncate">
              {hasStock ? t.product.buyNow : t.product.outOfStock}
            </span>
          </button>

          {/* Add To Cart (Compact Icon Button on Same Row) */}
          <button
            type="button"
            disabled={!hasStock}
            onClick={handleAddToCart}
            aria-label={t.product.addToCart}
            title={t.product.addToCart}
            className="
              flex h-9 w-9 shrink-0 items-center
              justify-center
              rounded-lg
              border border-indigo-200
              bg-indigo-50
              text-[#4F46E5]
              transition-all duration-200
              hover:border-[#4F46E5]
              hover:bg-[#4F46E5]
              hover:text-white
              active:scale-[0.97]
              disabled:cursor-not-allowed
              disabled:opacity-50
              sm:h-10 sm:w-10
            "
          >
            <ShoppingCart size={15} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </article>
  );
}
