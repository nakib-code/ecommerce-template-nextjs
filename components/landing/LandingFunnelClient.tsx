"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Plus,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { resolveColorHex } from "@/components/admin/ProductVariantsEditor";
import { formatBDT } from "@/lib/currency";
import {
  calculateLandingPackageSummary,
  type LandingPackageLike,
} from "@/lib/landing-page";
import {
  trackBeginCheckout,
  trackPurchase,
  trackViewItem,
} from "@/lib/marketing/tracker";

interface LandingVariant {
  sku: string;
  size: string;
  color: string;
  price?: number;
  stock: number;
}

interface UpsellProduct {
  _id: string;
  title: string;
  price: number;
  category: string;
  image: string;
}

interface FunnelProps {
  siteName: string;
  headline: string;
  subheadline?: string;
  badgeText?: string;
  themeColor: "slate" | "emerald" | "rose" | "amber";
  benefits: string[];
  packages: LandingPackageLike[];
  product: {
    _id: string;
    title: string;
    price: number;
    category: string;
    stock: number;
    image: string;
    description: string;
    variants: LandingVariant[];
  };
  upsellProducts?: UpsellProduct[];
  insideDhakaCharge: number;
  outsideDhakaCharge: number;
}

const THEME_STYLES = {
  slate: {
    heroBg: "from-[#0F172A] via-slate-900 to-slate-800",
    ctaBg: "bg-[#0F172A] hover:bg-slate-800",
    badge: "bg-amber-400/15 text-amber-300 border-amber-400/30",
    ring: "border-[#0F172A] bg-slate-50",
  },
  emerald: {
    heroBg: "from-emerald-950 via-emerald-900 to-teal-900",
    ctaBg: "bg-emerald-700 hover:bg-emerald-800",
    badge: "bg-emerald-400/15 text-emerald-200 border-emerald-400/30",
    ring: "border-emerald-700 bg-emerald-50/60",
  },
  rose: {
    heroBg: "from-rose-950 via-rose-900 to-red-900",
    ctaBg: "bg-rose-600 hover:bg-rose-700",
    badge: "bg-rose-400/15 text-rose-200 border-rose-400/30",
    ring: "border-rose-600 bg-rose-50/60",
  },
  amber: {
    heroBg: "from-amber-950 via-stone-900 to-amber-900",
    ctaBg: "bg-amber-600 hover:bg-amber-700",
    badge: "bg-amber-400/15 text-amber-200 border-amber-400/30",
    ring: "border-amber-600 bg-amber-50/60",
  },
};

export default function LandingFunnelClient({
  siteName,
  headline,
  subheadline,
  badgeText,
  themeColor,
  benefits,
  packages,
  product,
  upsellProducts = [],
  insideDhakaCharge,
  outsideDhakaCharge,
}: FunnelProps) {
  const theme = THEME_STYLES[themeColor] ?? THEME_STYLES.slate;

  const [selectedPkgIndex, setSelectedPkgIndex] = useState(
    packages.length > 1 ? 1 : 0
  );
  const [selectedUpsellIds, setSelectedUpsellIds] = useState<string[]>([]);
  const [selectedSize, setSelectedSize] = useState(
    () => product.variants.find((v) => v.size && v.stock > 0)?.size || ""
  );
  const [selectedColor, setSelectedColor] = useState(
    () => product.variants.find((v) => v.color && v.stock > 0)?.color || ""
  );

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [deliveryArea, setDeliveryArea] = useState<
    "INSIDE_DHAKA" | "OUTSIDE_DHAKA"
  >("INSIDE_DHAKA");
  const [submitting, setSubmitting] = useState(false);
  const [orderDoneId, setOrderDoneId] = useState<string | null>(null);

  const trackedViewRef = useRef(false);
  const trackedCheckoutRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(
    `lp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
  );

  const uniqueSizes = useMemo(
    () =>
      Array.from(
        new Set(product.variants.map((v) => v.size.trim()).filter(Boolean))
      ),
    [product.variants]
  );

  const uniqueColors = useMemo(
    () =>
      Array.from(
        new Set(product.variants.map((v) => v.color.trim()).filter(Boolean))
      ),
    [product.variants]
  );

  // Fire Meta Pixel + GA4 ViewContent once on landing page load
  useEffect(() => {
    if (trackedViewRef.current) return;
    trackedViewRef.current = true;
    trackViewItem({
      item_id: product._id,
      item_name: product.title,
      item_category: product.category,
      price: product.price,
      quantity: 1,
    });
  }, [product._id, product.title, product.category, product.price]);

  const activePkg = packages[selectedPkgIndex] ?? {
    label: "১ পিস",
    quantity: 1,
    price: product.price,
  };

  const selectedUpsells = useMemo(
    () => upsellProducts.filter((u) => selectedUpsellIds.includes(u._id)),
    [upsellProducts, selectedUpsellIds]
  );

  const upsellSubtotal = useMemo(
    () => selectedUpsells.reduce((sum, u) => sum + u.price, 0),
    [selectedUpsells]
  );

  const baseDelivery =
    deliveryArea === "INSIDE_DHAKA" ? insideDhakaCharge : outsideDhakaCharge;

  const summary = calculateLandingPackageSummary({
    unitPrice: product.price,
    pkg: activePkg,
    deliveryCharge: baseDelivery,
  });

  const grandTotal = summary.grandTotal + upsellSubtotal;

  const toggleUpsell = (id: string) => {
    setSelectedUpsellIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Capture incomplete checkout + fire InitiateCheckout once phone is entered
  const handlePhoneBlur = () => {
    const cleanPhone = phone.trim();
    if (cleanPhone.length < 11) return;

    if (!trackedCheckoutRef.current) {
      trackedCheckoutRef.current = true;
      trackBeginCheckout(
        [
          {
            item_id: product._id,
            item_name: product.title,
            item_category: product.category,
            price: activePkg.price / Math.max(1, activePkg.quantity),
            quantity: activePkg.quantity,
          },
          ...selectedUpsells.map((u) => ({
            item_id: u._id,
            item_name: u.title,
            item_category: u.category,
            price: u.price,
            quantity: 1,
          })),
        ],
        grandTotal
      );
    }

    fetch("/api/checkout/abandoned", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: cleanPhone,
        name,
        address,
        city,
        items: [
          {
            productId: product._id,
            title: `${product.title} (${activePkg.label})`,
            price: activePkg.price / Math.max(1, activePkg.quantity),
            quantity: activePkg.quantity,
            image: product.image,
          },
          ...selectedUpsells.map((u) => ({
            productId: u._id,
            title: u.title,
            price: u.price,
            quantity: 1,
            image: u.image,
          })),
        ],
      }),
    }).catch(() => {});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const variantNote = [selectedSize, selectedColor]
      .filter(Boolean)
      .join(" / ");
    const addressWithVariant = variantNote
      ? `${address.trim()} [অপশন: ${variantNote}]`
      : address.trim();

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [
            {
              product: product._id,
              quantity: activePkg.quantity,
            },
            ...selectedUpsells.map((u) => ({
              product: u._id,
              quantity: 1,
            })),
          ],
          shippingAddress: {
            name: name.trim(),
            phone: phone.trim(),
            address: addressWithVariant,
            city: city.trim() || "Dhaka",
            deliveryArea,
          },
          paymentMethod: "COD",
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "অর্ডার কনফার্ম করা যায়নি");
      }

      const orderId = String(json.data?._id || "");

      // Fire deduplicated Meta Pixel + GA4 Purchase event (matches server CAPI eventId!)
      trackPurchase({
        orderId,
        value:
          typeof json.data?.totalPrice === "number"
            ? json.data.totalPrice
            : grandTotal,
        shipping: summary.effectiveDelivery,
        paymentType: "COD",
        eventId: json.trackingEventId,
        items: [
          {
            item_id: product._id,
            item_name: product.title,
            item_category: product.category,
            price: activePkg.price / Math.max(1, activePkg.quantity),
            quantity: activePkg.quantity,
          },
          ...selectedUpsells.map((u) => ({
            item_id: u._id,
            item_name: u.title,
            item_category: u.category,
            price: u.price,
            quantity: 1,
          })),
        ],
      });

      setOrderDoneId(orderId || "CONFIRMED");
      toast.success("অর্ডার সফলভাবে কনফার্ম হয়েছে!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "অর্ডার ব্যর্থ হয়েছে");
    } finally {
      setSubmitting(false);
    }
  };

  if (orderDoneId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-black text-[#0F172A]">
            অর্ডার কনফার্ম হয়েছে!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            ধন্যবাদ <span className="font-bold">{name || "কাস্টমার"}</span>! খুব
            শীঘ্রই আমাদের প্রতিনিধি আপনার{" "}
            <span className="font-bold">{phone}</span> নম্বরে কল করে কনফার্ম
            করবেন।
          </p>
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-mono font-bold text-[#0F172A]">
            Order ID: #{orderDoneId.slice(-8).toUpperCase()}
          </div>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              href="/track"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-5 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Truck className="h-4 w-4" />
              অর্ডার ট্র্যাক করুন
            </Link>
            <Link
              href="/products"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-xs font-bold text-[#0F172A] hover:border-[#0F172A]"
            >
              আরও প্রোডাক্ট দেখুন
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0F172A]">
      {/* ================= HERO SECTION ================= */}
      <section
        className={`bg-gradient-to-br ${theme.heroBg} px-4 py-10 text-white sm:py-14`}
      >
        <div className="mx-auto grid max-w-5xl items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-white/60">
                {siteName}
              </span>
              {badgeText && (
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-bold ${theme.badge}`}
                >
                  <Tag className="h-3 w-3" />
                  {badgeText}
                </span>
              )}
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {headline}
            </h1>

            {subheadline && (
              <p className="text-sm leading-6 text-white/80 sm:text-base">
                {subheadline}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#order-form"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-extrabold text-[#0F172A] shadow-lg transition hover:bg-amber-300"
              >
                এখনই অর্ডার করুন — {formatBDT(activePkg.price)}
              </a>
              <span className="inline-flex items-center gap-1.5 text-xs text-white/80">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                এক টাকাও অগ্রিম লাগবে না
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-white/15 bg-white/5 shadow-2xl">
              {product.image ? (
                <Image
                  src={product.image}
                  alt={product.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-white/50">
                  {product.title}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================= BENEFITS SECTION ================= */}
      {benefits.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-8 sm:py-10">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
            <h2 className="text-lg font-extrabold text-[#0F172A] sm:text-xl">
              কেন এই প্রোডাক্টটি আপনার জন্য সেরা?
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {benefits.map((b, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3 text-sm text-slate-800"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ================= 1-STEP ORDER FORM + PACKAGES + ORDER BUMP ================= */}
      <section id="order-form" className="mx-auto max-w-5xl px-4 pb-16">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-black text-[#0F172A]">
              অর্ডার করতে নিচের ফর্মটি পূরণ করুন
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              সারাদেশে ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে দেখে টাকা দিন।
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
            {/* LEFT: Packages + Variants + Order Bump Upsells */}
            <div className="space-y-5 lg:col-span-6">
              {/* Step 1: Packages */}
              <div className="space-y-2.5">
                <p className="text-sm font-extrabold text-[#0F172A]">
                  ১. পছন্দের প্যাকেজ বেছে নিন:
                </p>

                {packages.map((pkg, idx) => {
                  const active = idx === selectedPkgIndex;
                  const reg = product.price * pkg.quantity;
                  const save = Math.max(0, reg - pkg.price);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedPkgIndex(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border-2 p-3.5 text-left transition ${
                        active
                          ? theme.ring
                          : "border-slate-200 bg-white hover:border-slate-400"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                            active
                              ? "border-[#0F172A] bg-[#0F172A]"
                              : "border-slate-300"
                          }`}
                        >
                          {active && (
                            <span className="h-2 w-2 rounded-full bg-white" />
                          )}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-[#0F172A]">
                              {pkg.label}
                            </span>
                            {pkg.badge && (
                              <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                                {pkg.badge}
                              </span>
                            )}
                            {pkg.freeDelivery && (
                              <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                ফ্রি ডেলিভারি
                              </span>
                            )}
                          </div>
                          {save > 0 && (
                            <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                              সাশ্রয় {formatBDT(save)}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-black text-[#0F172A]">
                          {formatBDT(pkg.price)}
                        </p>
                        {save > 0 && (
                          <p className="text-xs text-slate-400 line-through">
                            {formatBDT(reg)}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Optional Size / Color Variant Selector */}
              {(uniqueSizes.length > 0 || uniqueColors.length > 0) && (
                <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                  {uniqueSizes.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-bold text-slate-700">
                        সাইজ / ওজন:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {uniqueSizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setSelectedSize(sz)}
                            className={`rounded-md border px-3 py-1.5 text-xs font-bold transition ${
                              selectedSize === sz
                                ? "border-[#0F172A] bg-[#0F172A] text-white"
                                : "border-slate-200 bg-white text-[#0F172A]"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {uniqueColors.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-bold text-slate-700">
                        কালার:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {uniqueColors.map((col) => {
                          const hex = resolveColorHex(col);
                          return (
                            <button
                              key={col}
                              type="button"
                              onClick={() => setSelectedColor(col)}
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-bold transition ${
                                selectedColor === col
                                  ? "border-[#0F172A] bg-[#0F172A] text-white"
                                  : "border-slate-200 bg-white text-[#0F172A]"
                              }`}
                            >
                              {hex && (
                                <span
                                  className="h-3 w-3 rounded-full border border-slate-300"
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
                </div>
              )}

              {/* 1-Click Order Bump / Related Upsell Products */}
              {upsellProducts.length > 0 && (
                <div className="space-y-2.5 rounded-lg border-2 border-dashed border-amber-300 bg-amber-50/50 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold text-amber-950">
                      একই ডেলিভারি চার্জে আরও যোগ করুন (অর্ডার বাম্প):
                    </p>
                    <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">
                      এক্সট্রা চার্জ নেই
                    </span>
                  </div>

                  <div className="space-y-2">
                    {upsellProducts.map((u) => {
                      const checked = selectedUpsellIds.includes(u._id);
                      return (
                        <button
                          key={u._id}
                          type="button"
                          onClick={() => toggleUpsell(u._id)}
                          className={`flex w-full items-center gap-3 rounded-lg border p-2 text-left transition ${
                            checked
                              ? "border-[#0F172A] bg-white ring-1 ring-[#0F172A]"
                              : "border-amber-200/80 bg-white/90 hover:border-amber-400"
                          }`}
                        >
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md bg-slate-100">
                            {u.image && (
                              <Image
                                src={u.image}
                                alt={u.title}
                                fill
                                sizes="44px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-[#0F172A]">
                              {u.title}
                            </p>
                            <p className="text-xs font-black text-emerald-700">
                              + {formatBDT(u.price)}
                            </p>
                          </div>
                          <span
                            className={`inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-bold ${
                              checked
                                ? "bg-emerald-600 text-white"
                                : "bg-[#0F172A] text-white"
                            }`}
                          >
                            {checked ? (
                              <>
                                <CheckCircle2 className="h-3 w-3" />
                                যুক্ত
                              </>
                            ) : (
                              <>
                                <Plus className="h-3 w-3" />
                                যোগ
                              </>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Live Order Summary */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>প্যাকেজ মূল্য ({activePkg.label})</span>
                  <span className="font-semibold text-[#0F172A]">
                    {formatBDT(summary.packageTotal)}
                  </span>
                </div>
                {upsellSubtotal > 0 && (
                  <div className="mt-1.5 flex justify-between text-slate-600">
                    <span>অতিরিক্ত পণ্য ({selectedUpsells.length}টি)</span>
                    <span className="font-semibold text-[#0F172A]">
                      {formatBDT(upsellSubtotal)}
                    </span>
                  </div>
                )}
                <div className="mt-1.5 flex justify-between text-slate-600">
                  <span>ডেলিভারি চার্জ</span>
                  <span className="font-semibold text-[#0F172A]">
                    {summary.effectiveDelivery === 0
                      ? "ফ্রি!"
                      : formatBDT(summary.effectiveDelivery)}
                  </span>
                </div>
                <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-base font-black text-[#0F172A]">
                  <span>সর্বমোট বিল</span>
                  <span>{formatBDT(grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* RIGHT: Customer Details */}
            <div className="space-y-3.5 lg:col-span-6">
              <p className="text-sm font-extrabold text-[#0F172A]">
                ২. আপনার ডেলিভারি তথ্য দিন:
              </p>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  আপনার নাম *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="আপনার সম্পূর্ণ নাম লিখুন"
                  className="h-11 w-full rounded-lg border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0F172A]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  মোবাইল নম্বর (১১ ডিজিট) *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={handlePhoneBlur}
                  placeholder="017XXXXXXXX"
                  className="h-11 w-full rounded-lg border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0F172A]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  সম্পূর্ণ ঠিকানা *
                </label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="বাসা/রোড, এলাকা, থানা, জেলা"
                  className="h-11 w-full rounded-lg border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0F172A]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  শহর / জেলা
                </label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="ঢাকা"
                  className="h-11 w-full rounded-lg border border-slate-200 px-3.5 text-sm outline-none focus:border-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setDeliveryArea("INSIDE_DHAKA")}
                  className={`rounded-lg border p-2.5 text-xs font-bold transition ${
                    deliveryArea === "INSIDE_DHAKA"
                      ? "border-[#0F172A] bg-[#0F172A] text-white"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  ঢাকার ভেতরে ({formatBDT(insideDhakaCharge)})
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryArea("OUTSIDE_DHAKA")}
                  className={`rounded-lg border p-2.5 text-xs font-bold transition ${
                    deliveryArea === "OUTSIDE_DHAKA"
                      ? "border-[#0F172A] bg-[#0F172A] text-white"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  ঢাকার বাইরে ({formatBDT(outsideDhakaCharge)})
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-extrabold text-white shadow-md transition disabled:opacity-60 ${theme.ctaBg}`}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Truck className="h-4 w-4" />
                )}
                {submitting
                  ? "অর্ডার কনফার্ম হচ্ছে..."
                  : `অর্ডার কনফার্ম করুন (${formatBDT(grandTotal)})`}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
