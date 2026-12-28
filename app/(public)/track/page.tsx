"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Package,
  Search,
  Store,
  Truck,
  XCircle,
} from "lucide-react";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface TrackedOrder {
  _id: string;
  shortId: string;
  status: "Pending" | "Processing" | "Delivered" | "Cancelled";
  isPaid: boolean;
  totalPrice: number;
  itemCount: number;
  originCity: string;
  destinationCity: string;
  deliveryArea: string;
  createdAt: string;
  courier?: {
    provider?: string;
    consignmentId?: string;
    trackingCode?: string;
    status?: string;
  } | null;
}

export default function TrackOrderPage() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);

    try {
      const res = await fetch(
        `/api/orders/track?orderId=${encodeURIComponent(
          orderId.trim()
        )}&phone=${encodeURIComponent(phone.trim())}`
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Order not found");
      }
      setOrder(json.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isBn
            ? "অর্ডার খুঁজে পাওয়া যায়নি।"
            : "Unable to find your order."
      );
    } finally {
      setLoading(false);
    }
  };

  const stepIndex = !order
    ? 0
    : order.status === "Delivered"
      ? 3
      : order.status === "Processing"
        ? order.courier?.trackingCode
          ? 2
          : 1
        : 0;

  const progressPercent =
    order?.status === "Cancelled"
      ? 0
      : stepIndex === 0
        ? 15
        : stepIndex === 1
          ? 45
          : stepIndex === 2
            ? 75
            : 100;

  const timelineSteps = [
    {
      title: isBn ? "অর্ডার গ্রহণ করা হয়েছে" : "Order Confirmed",
      desc: isBn ? "আপনার অর্ডারটি স্টোরে রিসিভ হয়েছে" : "Your order has been received",
      icon: Clock,
    },
    {
      title: isBn ? "প্যাকিং ও প্রস্তুত" : "Packed & Ready",
      desc: isBn ? "পণ্য প্যাকিং করে কুরিয়ারের জন্য রেডি করা হয়েছে" : "Items packed and ready for dispatch",
      icon: Package,
    },
    {
      title: isBn ? "কুরিয়ারে ডেলিভারির পথে" : "In Transit",
      desc: isBn
        ? `${order?.originCity || "Dhaka Hub"} থেকে ${order?.destinationCity || ""} এর পথে`
        : `On the way from ${order?.originCity || "Dhaka Hub"} to ${order?.destinationCity || ""}`,
      icon: Truck,
    },
    {
      title: isBn ? "ডেলিভারি সম্পন্ন" : "Delivered",
      desc: isBn ? "পণ্য সফলভাবে আপনার হাতে পৌঁছেছে" : "Parcel delivered to your doorstep",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="rounded-lg border border-slate-800 bg-[#0F172A] p-6 text-white sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-indigo-600 text-white">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "আপনার অর্ডার ট্র্যাক করুন" : "Track Your Order"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "অর্ডার আইডি এবং মোবাইল নম্বর দিয়ে দেখুন আপনার পার্সেল এখন কোথায় আছে।"
                : "Enter your Order ID and phone number to see live shipment progress."}
            </p>
          </div>
        </div>

        {/* Search Form */}
        <form
          onSubmit={handleTrack}
          className="mt-5 grid gap-3 sm:grid-cols-12"
        >
          <input
            type="text"
            required
            placeholder={
              isBn ? "অর্ডার আইডি (যেমন: A1B2C3D4)" : "Order ID (e.g. A1B2C3D4)"
            }
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="rounded-md border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-indigo-500 sm:col-span-5"
          />
          <input
            type="tel"
            required
            placeholder={
              isBn ? "মোবাইল নম্বর (01XXXXXXXXX)" : "Phone (01XXXXXXXXX)"
            }
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="rounded-md border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-indigo-500 sm:col-span-4"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-60 sm:col-span-3"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            {isBn ? "ট্র্যাক করুন" : "Track Now"}
          </button>
        </form>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Tracking Result */}
      {order && (
        <div className="mt-6 space-y-5">
          {/* Origin -> Destination Route Map Card */}
          <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  {isBn ? "অর্ডার আইডি" : "Order ID"}
                </p>
                <p className="font-mono text-lg font-extrabold text-slate-950">
                  #{order.shortId}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {order.courier?.provider && (
                  <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-bold uppercase text-indigo-700">
                    {order.courier.provider}
                    {order.courier.trackingCode
                      ? ` • ${order.courier.trackingCode}`
                      : ""}
                  </span>
                )}
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800">
                  {formatBDT(order.totalPrice)} ({order.itemCount}{" "}
                  {isBn ? "টি আইটেম" : "items"})
                </span>
              </div>
            </div>

            {/* Visual Route: Origin Hub ---> Destination City */}
            <div className="mt-5 rounded-lg border border-slate-100 bg-slate-50/70 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-white">
                    <Store className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      {isBn ? "যেখান থেকে আসছে" : "From"}
                    </p>
                    <p className="text-sm font-bold text-slate-950">
                      {order.originCity}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-right">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      {isBn ? "যেখানে যাচ্ছে" : "Destination"}
                    </p>
                    <p className="text-sm font-bold text-slate-950">
                      {order.destinationCity}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-emerald-600 text-white">
                    <MapPin className="h-5 w-5" />
                  </div>
                </div>
              </div>

              {/* Animated Route Progress Bar */}
              <div className="relative mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full transition-all duration-500 ${
                    order.status === "Cancelled"
                      ? "bg-rose-500"
                      : "bg-gradient-to-r from-indigo-600 to-emerald-500"
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Cancelled State or 4-Step Timeline */}
            {order.status === "Cancelled" ? (
              <div className="mt-5 flex items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-800">
                <XCircle className="h-5 w-5 shrink-0" />
                <p className="text-sm font-semibold">
                  {isBn
                    ? "এই অর্ডারটি ক্যান্সেল করা হয়েছে।"
                    : "This order has been cancelled."}
                </p>
              </div>
            ) : (
              <div className="mt-6 grid gap-3 sm:grid-cols-4">
                {timelineSteps.map((step, idx) => {
                  const Icon = step.icon;
                  const done = idx <= stepIndex;
                  return (
                    <div
                      key={step.title}
                      className={`rounded-lg border p-3.5 transition ${
                        done
                          ? "border-emerald-200 bg-emerald-50/50"
                          : "border-slate-200 bg-white opacity-60"
                      }`}
                    >
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-md ${
                          done
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <p className="mt-2.5 text-xs font-bold text-slate-950">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
                        {step.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
