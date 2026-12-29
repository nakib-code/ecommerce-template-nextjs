"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";
import { validateComboOrderItems } from "@/lib/combo";
import { formatBDT } from "@/lib/currency";
import { fetchProductsByIds } from "@/lib/fetch-products-by-ids";
import {
  trackAddToCart,
  trackRemoveFromCart,
  trackViewCart,
} from "@/lib/marketing/tracker";
import { useLanguage } from "@/providers/LanguageProvider";
import { useCartHydrated, useCartStore } from "@/store/useCartStore";

export default function CartPage() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const {
    cart,
    comboBundles,
    removeFromCart,
    removeComboBundle,
    updateQuantity,
    syncCartWithProducts,
    getTotalItems,
    getTotalPrice,
    clearCart,
  } = useCartStore();

  const mounted = useCartHydrated();
  const cartIdsKey = Array.from(
    new Set([
      ...cart.map((item) => item._id),
      ...comboBundles.flatMap((bundle) =>
        bundle.items.map((entry) => entry.product._id)
      ),
    ])
  ).join(",");
  const viewCartTrackedRef = useRef(false);

  useEffect(() => {
    if (
      !mounted ||
      viewCartTrackedRef.current ||
      (cart.length === 0 && comboBundles.length === 0)
    ) {
      return;
    }
    viewCartTrackedRef.current = true;
    trackViewCart(
      [
        ...cart.map((item) => ({
          item_id: item._id,
          item_name: item.title,
          price: item.price,
          quantity: item.quantity,
        })),
        ...comboBundles.flatMap((bundle) =>
          bundle.items.map((entry) => ({
            item_id: entry.product._id,
            item_name: entry.product.title,
            price: entry.product.price,
            quantity: entry.quantity,
          }))
        ),
      ],
      getTotalPrice()
    );
  }, [mounted, cart, comboBundles, getTotalPrice]);

  // Validate persisted cart prices and stock against the database
  useEffect(() => {
    if (!mounted || !cartIdsKey) {
      return;
    }

    let cancelled = false;

    async function validateCart() {
      try {
        const freshProducts = await fetchProductsByIds(cartIdsKey.split(","));

        if (!cancelled && freshProducts) {
          const { removedCount, updatedCount, removedBundleCount } =
            syncCartWithProducts(freshProducts);

          if (removedBundleCount > 0) {
            toast.info(
              `${removedBundleCount} combo ${
                removedBundleCount === 1 ? "pack was" : "packs were"
              } removed because an item went out of stock or is no longer combo-eligible.`
            );
          } else if (removedCount > 0) {
            toast.info(
              `${removedCount} unavailable or combo-only ${
                removedCount === 1 ? "item was" : "items were"
              } removed from your cart.`
            );
          } else if (updatedCount > 0) {
            toast.info(
              "Your cart was updated to reflect the latest prices and stock."
            );
          }
        }
      } catch {
        // Keep existing cart visible if validation request fails transiently
      }
    }

    void validateCart();

    return () => {
      cancelled = true;
    };
  }, [mounted, cartIdsKey, syncCartWithProducts]);

  if (!mounted) {
    return <DeliveryTruckLoader />;
  }

  const totalPrice = getTotalPrice();
  const totalItemsCount = getTotalItems();
  const comboRule = validateComboOrderItems(cart);

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24 lg:pb-12">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F172A] text-white">
              <ShoppingBag className="h-5 w-5" />
            </div>

            <div>
              <h1 className="text-xl font-black tracking-tight text-[#0F172A] sm:text-2xl">
                {isBn ? "শপিং কার্ট" : "Shopping Cart"}
              </h1>

              <p className="text-xs text-slate-500 sm:text-sm">
                {isBn
                  ? `আপনার কার্টে ${totalItemsCount}টি প্রোডাক্ট আছে`
                  : `${totalItemsCount} ${totalItemsCount === 1 ? "item" : "items"} in your cart`}
              </p>
            </div>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] transition hover:border-[#0F172A] sm:text-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            {isBn ? "আরও শপিং করুন" : "Continue Shopping"}
          </Link>
        </div>

        {/* Empty Cart */}
        {cart.length === 0 && comboBundles.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-14 text-center shadow-xs sm:px-6 sm:py-20">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 sm:h-16 sm:w-16">
              <ShoppingBag className="h-6 w-6 text-slate-500 sm:h-7 sm:w-7" />
            </div>

            <h2 className="mt-4 text-lg font-extrabold text-[#0F172A] sm:mt-5 sm:text-xl">
              {isBn ? "আপনার কার্টটি খালি" : "Your cart is empty"}
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-xs text-slate-500 sm:text-sm">
              {isBn
                ? "এখনো কোনো প্রোডাক্ট কার্টে যোগ করা হয়নি। পছন্দের পণ্য বেছে নিন।"
                : "Looks like you haven't added anything to your cart yet."}
            </p>

            <Button
              asChild
              className="mt-5 rounded-lg bg-[#0F172A] px-6 font-bold text-white hover:bg-slate-800 sm:mt-6"
            >
              <Link href="/products">
                {isBn ? "শপিং শুরু করুন" : "Start Shopping"}
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-3 lg:gap-8">
            {/* Cart Items */}
            <div className="space-y-3 sm:space-y-4 lg:col-span-2">
              {/* Combo Minimum Warning Banner */}
              {!comboRule.isValid && (
                <div
                  role="alert"
                  className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:rounded-2xl"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                    <div className="space-y-1 text-xs sm:text-sm">
                      <p className="font-bold">
                        Minimum {comboRule.minItems} combo items required
                      </p>
                      <p className="text-amber-900">
                        {comboRule.message} Add more combo items or remove
                        combo-exclusive items to continue to checkout.
                      </p>
                    </div>
                  </div>

                  <Button
                    asChild
                    size="sm"
                    className="w-fit shrink-0 bg-black text-white hover:bg-slate-800"
                  >
                    <Link href="/combo">
                      <Layers className="mr-1.5 h-4 w-4" />
                      Add Combo Items
                    </Link>
                  </Button>
                </div>
              )}

              {/* Locked Combo Packs */}
              {comboBundles.map((bundle, bundleIndex) => {
                const bundleUnits = bundle.items.reduce(
                  (sum, entry) => sum + entry.quantity,
                  0
                );
                const bundleRegularTotal = bundle.items.reduce(
                  (sum, entry) =>
                    sum + entry.product.regularPrice * entry.quantity,
                  0
                );
                const bundleTotal = bundle.items.reduce(
                  (sum, entry) => sum + entry.product.price * entry.quantity,
                  0
                );
                const bundleSavings = Math.max(
                  0,
                  bundleRegularTotal - bundleTotal
                );

                return (
                  <div
                    key={bundle.bundleId}
                    className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm sm:rounded-2xl"
                  >
                    {/* Bundle Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-950 px-4 py-3 text-white">
                      <div className="flex items-center gap-2">
                        <Layers className="h-4 w-4 text-amber-400" />
                        <span className="text-sm font-bold">
                          Combo Pack {comboBundles.length > 1 ? `#${bundleIndex + 1}` : ""}
                        </span>
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                          Locked · {bundleUnits} items
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          for (const entry of bundle.items) {
                            trackRemoveFromCart({
                              item_id: entry.product._id,
                              item_name: entry.product.title,
                              price: entry.product.price,
                              quantity: entry.quantity,
                            });
                          }
                          removeComboBundle(bundle.bundleId);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove Combo
                      </button>
                    </div>

                    {/* Locked Bundle Items (Read-only quantities, no +/- steppers) */}
                    <div className="divide-y divide-slate-100 px-3 sm:px-4">
                      {bundle.items.map((entry) => (
                        <div
                          key={`${bundle.bundleId}-${entry.product._id}`}
                          className="flex items-center gap-3 py-3"
                        >
                          <Link
                            href={`/products/${entry.product._id}`}
                            className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:h-16 sm:w-16"
                          >
                            {entry.product.image ? (
                              <Image
                                src={entry.product.image}
                                alt={entry.product.title}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
                                No image
                              </div>
                            )}
                          </Link>

                          <div className="min-w-0 flex-1">
                            <Link href={`/products/${entry.product._id}`}>
                              <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 hover:underline">
                                {entry.product.title}
                              </h3>
                            </Link>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span
                                className={
                                  entry.product.isComboPriceApplied
                                    ? "font-semibold text-emerald-700"
                                    : entry.product.isFlashSale
                                      ? "font-semibold text-red-600"
                                      : "font-medium text-slate-700"
                                }
                              >
                                {formatBDT(entry.product.price)}
                              </span>
                              {entry.product.regularPrice >
                                entry.product.price && (
                                <span className="text-slate-400 line-through">
                                  {formatBDT(entry.product.regularPrice)}
                                </span>
                              )}
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700">
                                ×{entry.quantity}
                              </span>
                            </div>
                          </div>

                          <p className="shrink-0 text-sm font-bold text-slate-950">
                            {formatBDT(entry.product.price * entry.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Bundle Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3">
                      <div className="text-xs text-slate-500">
                        {bundleSavings > 0 ? (
                          <span className="font-semibold text-emerald-700">
                            You save {formatBDT(bundleSavings)} on this combo
                          </span>
                        ) : (
                          <span>
                            Items inside a combo pack are locked together.
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-2">
                        <span className="text-xs text-slate-500">
                          Combo Total:
                        </span>
                        <span className="text-base font-black text-slate-950">
                          {formatBDT(bundleTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {cart.map((item) => {
                const image = item.image || "";

                return (
                  <div
                    key={item._id}
                    className="rounded-xl border bg-white p-3 shadow-sm sm:rounded-2xl sm:p-4"
                  >
                    <div className="flex gap-3 sm:gap-4">
                      {/* Image */}
                      <Link
                        href={`/products/${item._id}`}
                        className="shrink-0"
                      >
                        <div className="relative h-20 w-20 overflow-hidden rounded-lg bg-slate-100 sm:h-24 sm:w-24 sm:rounded-xl">
                          {image ? (
                            <Image
                              src={image}
                              alt={item.title}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
                              No image
                            </div>
                          )}
                        </div>
                      </Link>

                      {/* Information */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2 sm:gap-4">
                          <div className="min-w-0">
                            <Link href={`/products/${item._id}`}>
                              <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 hover:underline sm:text-base">
                                {item.title}
                              </h3>
                            </Link>

                            {item.placement === "combo" && (
                              <span className="mt-1 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                Combo Exclusive
                              </span>
                            )}

                            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm">
                              <span
                                className={
                                  item.isFlashSale
                                    ? "font-semibold text-red-600"
                                    : undefined
                                }
                              >
                                {formatBDT(item.price)}
                              </span>
                              {item.isFlashSale &&
                                typeof item.regularPrice === "number" &&
                                item.regularPrice > item.price && (
                                  <span className="text-slate-400 line-through">
                                    {formatBDT(item.regularPrice)}
                                  </span>
                                )}
                              <span>{isBn ? "প্রতি পিস" : "per item"}</span>
                            </p>
                          </div>

                          {/* Remove */}
                          <button
                            type="button"
                            onClick={() => {
                              trackRemoveFromCart({
                                item_id: item._id,
                                item_name: item.title,
                                price: item.price,
                                quantity: item.quantity,
                              });
                              removeFromCart(item._id);
                            }}
                            className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 sm:p-2"
                            aria-label={`Remove ${item.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Bottom */}
                        <div className="mt-3.5 flex items-center justify-between gap-2 sm:mt-4">
                          {/* Quantity */}
                          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50">
                            <button
                              type="button"
                              onClick={() => {
                                trackRemoveFromCart({
                                  item_id: item._id,
                                  item_name: item.title,
                                  price: item.price,
                                  quantity: 1,
                                });
                                updateQuantity(
                                  item._id,
                                  item.quantity - 1
                                );
                              }}
                              disabled={item.quantity <= 1}
                              className="flex h-8 w-8 items-center justify-center text-slate-700 transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:w-9"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </button>

                            <span className="w-8 text-center text-xs font-bold text-[#0F172A] sm:w-10 sm:text-sm">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() => {
                                trackAddToCart({
                                  item_id: item._id,
                                  item_name: item.title,
                                  price: item.price,
                                  quantity: 1,
                                });
                                updateQuantity(
                                  item._id,
                                  item.quantity + 1
                                );
                              }}
                              disabled={item.quantity >= item.stock}
                              className="flex h-8 w-8 items-center justify-center text-slate-700 transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:w-9"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </button>
                          </div>

                          {/* Item Total */}
                          <p className="text-sm font-black text-[#0F172A] sm:text-base">
                            {formatBDT(item.price * item.quantity)}
                          </p>
                        </div>

                        {/* Stock Warning */}
                        {item.quantity >= item.stock && (
                          <p className="mt-1.5 text-[10px] text-amber-600 sm:mt-2 sm:text-xs">
                            {isBn
                              ? "সর্বোচ্চ স্টক পরিমাণ যোগ করা হয়েছে।"
                              : "Maximum available quantity reached."}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Clear Cart */}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={clearCart}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-rose-600 sm:text-sm"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {isBn ? "কার্ট খালি করুন" : "Clear Cart"}
                </button>
              </div>
            </div>

            {/* Order Summary */}
            <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:sticky lg:top-24">
              <h2 className="text-base font-extrabold text-[#0F172A] sm:text-lg">
                {isBn ? "অর্ডার সামারি" : "Order Summary"}
              </h2>

              <div className="my-4 border-t border-slate-100" />

              <div className="space-y-3">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-slate-500">
                    {isBn ? "সাবটোটাল" : "Subtotal"}
                  </span>

                  <span className="font-semibold text-[#0F172A]">
                    {formatBDT(totalPrice)}
                  </span>
                </div>

                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-slate-500">
                    {isBn ? "ডেলিভারি চার্জ" : "Shipping"}
                  </span>

                  <span className="font-medium text-slate-600">
                    {isBn ? "চেকআউটে যুক্ত হবে" : "Calculated at checkout"}
                  </span>
                </div>
              </div>

              <div className="my-4 border-t border-slate-100" />

              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#0F172A] sm:text-base">
                  {isBn ? "মোট" : "Total"}
                </span>

                <span className="text-xl font-black text-[#0F172A] sm:text-2xl">
                  {formatBDT(totalPrice)}
                </span>
              </div>

              {comboRule.isValid ? (
                <Button
                  asChild
                  size="lg"
                  className="mt-5 h-11 w-full rounded-lg bg-[#0F172A] text-sm font-bold text-white hover:bg-slate-800"
                >
                  <Link href="/checkout" className="inline-flex items-center justify-center gap-2">
                    {isBn ? "চেকআউট করুন" : "Proceed to Checkout"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <div className="mt-5 space-y-2.5">
                  <Button
                    type="button"
                    size="lg"
                    disabled
                    className="h-11 w-full cursor-not-allowed rounded-lg opacity-60"
                  >
                    {isBn
                      ? `আরও ${comboRule.remaining}টি কম্বো আইটেম যোগ করুন`
                      : `Select ${comboRule.remaining} More Combo ${
                          comboRule.remaining === 1 ? "Item" : "Items"
                        }`}
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="w-full rounded-lg"
                  >
                    <Link href="/combo">
                      {isBn ? "কম্বো বিল্ডারে যান" : "Go to Combo Builder"}
                    </Link>
                  </Button>
                </div>
              )}

              {/* Trust Cues */}
              <div className="mt-5 space-y-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    {isBn
                      ? "পণ্য হাতে পেয়ে টাকা পরিশোধ (ক্যাশ অন ডেলিভারি)"
                      : "Cash on Delivery available nationwide"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-sky-600" />
                  <span>
                    {isBn
                      ? "২৪–৭২ ঘণ্টার মধ্যে দ্রুত হোম ডেলিভারি"
                      : "Fast 24–72 hr home delivery"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    {isBn ? "৭ দিনের সহজ রিটার্ন সুবিধা" : "Easy 7-day returns"}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* Sticky Mobile Checkout Bar */}
      {(cart.length > 0 || comboBundles.length > 0) && comboRule.isValid && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                {isBn ? "মোট বিল" : "Total"}
              </p>
              <p className="text-lg font-black leading-tight text-[#0F172A]">
                {formatBDT(totalPrice)}
              </p>
            </div>
            <Link
              href="/checkout"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-5 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              {isBn ? "চেকআউট করুন" : "Checkout"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
