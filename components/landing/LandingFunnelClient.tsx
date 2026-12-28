"use client";

import { useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { formatBDT } from "@/lib/currency";
import {
  calculateLandingPackageSummary,
  type LandingPackageLike,
} from "@/lib/landing-page";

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
    image: string;
    description: string;
  };
  insideDhakaCharge: number;
  outsideDhakaCharge: number;
}

const THEME_STYLES = {
  slate: {
    heroBg: "from-slate-950 via-slate-900 to-slate-800",
    ctaBg: "bg-slate-950 hover:bg-slate-800",
    badge: "bg-amber-400/15 text-amber-300 border-amber-400/30",
    ring: "border-slate-950 bg-slate-50",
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
  insideDhakaCharge,
  outsideDhakaCharge,
}: FunnelProps) {
  const theme = THEME_STYLES[themeColor] ?? THEME_STYLES.slate;

  const [selectedPkgIndex, setSelectedPkgIndex] = useState(
    packages.length > 1 ? 1 : 0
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

  const activePkg = packages[selectedPkgIndex] ?? {
    label: "১ পিস",
    quantity: 1,
    price: product.price,
  };

  const baseDelivery =
    deliveryArea === "INSIDE_DHAKA" ? insideDhakaCharge : outsideDhakaCharge;

  const summary = calculateLandingPackageSummary({
    unitPrice: product.price,
    pkg: activePkg,
    deliveryCharge: baseDelivery,
  });

  // Silently capture incomplete checkout when phone is valid
  const handlePhoneBlur = () => {
    const cleanPhone = phone.trim();
    if (cleanPhone.length < 11) return;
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
        ],
      }),
    }).catch(() => {});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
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
          ],
          shippingAddress: {
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim() || "Dhaka",
            deliveryArea,
          },
          paymentMethod: "COD",
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "অর্ডার কনফার্ম করা যায়নি");
      }

      setOrderDoneId(String(json.data?._id || json.order?._id || "CONFIRMED"));
      toast.success("আপনার অর্ডার সফলভাবে কনফার্ম হয়েছে!");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "অর্ডার করতে সমস্যা হয়েছে"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-20 text-slate-950">
      {/* Distraction-Free Hero */}
      <section
        className={`bg-gradient-to-br ${theme.heroBg} px-4 py-10 text-white sm:py-16`}
      >
        <div className="mx-auto grid max-w-5xl items-center gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold ${theme.badge}`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {badgeText || "স্পেশাল অফার"}
            </span>

            <h1 className="text-2xl font-extrabold leading-tight sm:text-4xl">
              {headline}
            </h1>

            {subheadline && (
              <p className="text-sm leading-6 text-white/80 sm:text-base">
                {subheadline}
              </p>
            )}

            <ul className="space-y-2 pt-2">
              {benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2.5 text-sm text-white/90"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3">
              <a
                href="#order-form"
                className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-300"
              >
                অর্ডার করতে নিচে যান ↓
              </a>
            </div>
          </div>

          <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-2xl">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.title}
                fill
                priority
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-white/40">
                {product.title}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Order Form & Tiered Combo Package Selector */}
      <section id="order-form" className="mx-auto max-w-3xl px-4 py-10">
        {orderDoneId ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-950">
              অর্ডার সফলভাবে গ্রহণ করা হয়েছে!
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              আমাদের প্রতিনিধি খুব শীঘ্রই আপনার নম্বরে কল করে অর্ডারটি কনফার্ম করবেন।
            </p>
            <p className="mt-3 font-mono text-xs text-slate-500">
              Order ID: #{orderDoneId.slice(-8).toUpperCase()}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
          >
            <div className="text-center">
              <h2 className="text-xl font-extrabold text-slate-950 sm:text-2xl">
                অর্ডার করতে নিচের ফর্মটি পূরণ করুন
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                অগ্রিম কোনো টাকা দিতে হবে না — পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন
              </p>
            </div>

            {/* Step 1: Tiered Combo Package Selector */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                ১. আপনার প্যাকেজ সিলেক্ট করুন
              </p>
              <div className="grid gap-3">
                {packages.map((pkg, idx) => {
                  const selected = idx === selectedPkgIndex;
                  return (
                    <button
                      key={pkg.label}
                      type="button"
                      onClick={() => setSelectedPkgIndex(idx)}
                      className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left transition ${
                        selected
                          ? theme.ring
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-950">
                            {pkg.label}
                          </span>
                          {pkg.badge && (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                              {pkg.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          পরিমাণ: {pkg.quantity} পিস
                          {pkg.freeDelivery ? " • ফ্রি ডেলিভারি" : ""}
                        </p>
                      </div>
                      <span className="text-base font-extrabold text-slate-950">
                        {formatBDT(pkg.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Shipping Details */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                ২. আপনার ডেলিভারি তথ্য দিন
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="আপনার পূর্ণ নাম *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-black"
                />
                <input
                  type="tel"
                  required
                  placeholder="মোবাইল নম্বর (01XXXXXXXXX) *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={handlePhoneBlur}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-black"
                />
              </div>

              <textarea
                rows={2}
                required
                placeholder="সম্পূর্ণ ঠিকানা (বাসা, রোড, এলাকা, থানা) *"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-black"
              />

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDeliveryArea("INSIDE_DHAKA");
                    setCity("Dhaka");
                  }}
                  className={`rounded-xl border-2 p-3 text-left text-xs font-bold transition ${
                    deliveryArea === "INSIDE_DHAKA"
                      ? theme.ring
                      : "border-slate-200"
                  }`}
                >
                  ঢাকার ভেতরে ({formatBDT(insideDhakaCharge)})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeliveryArea("OUTSIDE_DHAKA");
                    setCity("Outside Dhaka");
                  }}
                  className={`rounded-xl border-2 p-3 text-left text-xs font-bold transition ${
                    deliveryArea === "OUTSIDE_DHAKA"
                      ? theme.ring
                      : "border-slate-200"
                  }`}
                >
                  ঢাকার বাইরে ({formatBDT(outsideDhakaCharge)})
                </button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="space-y-1.5 rounded-2xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>প্যাকেজ মূল্য ({activePkg.quantity} পিস)</span>
                <span className="font-semibold">
                  {formatBDT(summary.packageTotal)}
                </span>
              </div>
              {summary.savings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>কম্বো সাশ্রয়</span>
                  <span className="font-bold">
                    -{formatBDT(summary.savings)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>ডেলিভারি চার্জ</span>
                <span className="font-semibold">
                  {summary.effectiveDelivery === 0
                    ? "ফ্রি!"
                    : formatBDT(summary.effectiveDelivery)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2 text-base font-extrabold text-slate-950">
                <span>সর্বমোট (ক্যাশ অন ডেলিভারি)</span>
                <span>{formatBDT(summary.grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-extrabold text-white shadow-lg transition disabled:opacity-60 ${theme.ctaBg}`}
            >
              {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
              {submitting
                ? "অর্ডার প্রসেস হচ্ছে..."
                : `অর্ডার কনফার্ম করুন — ${formatBDT(summary.grandTotal)}`}
            </button>

            <div className="flex items-center justify-center gap-6 pt-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                ১০০% নিরাপদ COD
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="h-4 w-4 text-slate-700" />
                দ্রুত হোম ডেলিভারি
              </span>
            </div>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} {siteName}
        </p>
      </section>
    </div>
  );
}
