"use client";

import Link from "next/link";
import { CheckCircle2, ShoppingBag, Truck } from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

interface OrderSuccessClientProps {
  orderId?: string;
  isAuthenticated: boolean;
  isStaff: boolean;
  ordersHref: string;
}

export default function OrderSuccessClient({
  orderId,
  isAuthenticated,
  isStaff,
  ordersHref,
}: OrderSuccessClientProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#FAF9F6] px-4 py-12">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
        {/* Success Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        {/* Heading */}
        <h1 className="mt-5 text-2xl font-black tracking-tight text-[#0F172A]">
          {isBn ? "অর্ডার কনফার্ম হয়েছে!" : "Order Confirmed!"}
        </h1>

        <p className="mt-2 text-xs leading-6 text-slate-500 sm:text-sm">
          {isBn
            ? "আপনার অর্ডারের জন্য ধন্যবাদ। আপনার ক্যাশ অন ডেলিভারি অর্ডারটি সফলভাবে গ্রহণ করা হয়েছে এবং দ্রুত প্রসেস করা হচ্ছে।"
            : "Thank you for your order. Your Cash on Delivery order has been received and is now being processed."}
        </p>

        {/* Order ID */}
        {orderId && (
          <div className="mt-5 rounded-lg border border-slate-200 bg-[#FAF9F6] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {isBn ? "অর্ডার আইডি" : "Order ID"}
            </p>
            <p className="mt-1 break-all font-mono text-sm font-black text-[#0F172A]">
              #{orderId.slice(-8).toUpperCase()}
            </p>
            <p className="mt-0.5 break-all font-mono text-[10px] text-slate-400">
              {orderId}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/track"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-5 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            <Truck className="h-4 w-4" />
            {isBn ? "অর্ডার ট্র্যাক করুন" : "Track Order"}
          </Link>

          {isAuthenticated ? (
            <Link
              href={ordersHref}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-bold text-[#0F172A] transition hover:border-[#0F172A]"
            >
              <ShoppingBag className="h-4 w-4" />
              {isStaff
                ? isBn
                  ? "সব অর্ডার দেখুন"
                  : "View Orders"
                : isBn
                  ? "আমার অর্ডার"
                  : "My Orders"}
            </Link>
          ) : (
            <Link
              href="/products"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-bold text-[#0F172A] transition hover:border-[#0F172A]"
            >
              <ShoppingBag className="h-4 w-4" />
              {isBn ? "আরও শপিং করুন" : "Continue Shopping"}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
