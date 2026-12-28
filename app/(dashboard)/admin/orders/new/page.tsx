"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  MapPin,
  Package,
  PhoneCall,
  Plus,
  PlusCircle,
  Receipt,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface ProductItem {
  _id: string;
  title: string;
  price: number;
  stock: number;
}

export default function ManualOrderEntryPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [deliveryArea, setDeliveryArea] = useState<
    "INSIDE_DHAKA" | "OUTSIDE_DHAKA"
  >("INSIDE_DHAKA");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/products?limit=24", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        const list = json.data || json.products || [];
        setProducts(list);
        if (list.length > 0) setProductId(list[0]._id);
      })
      .catch(() => {});
  }, []);

  const selectedProduct = products.find((p) => p._id === productId);
  const qty = Math.max(1, Number(quantity) || 1);
  const subtotal = (selectedProduct?.price ?? 0) * qty;
  const deliveryCharge = deliveryArea === "INSIDE_DHAKA" ? 60 : 120;
  const grandTotal = subtotal + (selectedProduct ? deliveryCharge : 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      toast.error(isBn ? "একটি প্রোডাক্ট সিলেক্ট করুন" : "Please select a product");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{ product: productId, quantity: qty }],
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
        throw new Error(json.message || "Failed to create order");
      }

      toast.success(
        isBn ? "অর্ডার সফলভাবে তৈরি হয়েছে!" : "Manual order created successfully!"
      );
      router.push("/admin/orders");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create order"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Dark Navy Top Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-600 text-white">
            <PhoneCall className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "ফোন / ইনবক্স অর্ডার এন্ট্রি" : "Manual / Phone Order Entry"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "ফেসবুক ইনবক্স, WhatsApp বা ফোনে আসা অর্ডার ১০ সেকেন্ডে এন্ট্রি করুন।"
                : "Quickly log orders received via Facebook Inbox, WhatsApp, or Phone."}
            </p>
          </div>
        </div>

        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          {isBn ? "সব অর্ডার" : "All Orders"}
        </Link>
      </div>

      {/* 2-Column Form + Live Order Summary */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-5 lg:grid-cols-12"
      >
        {/* Left: Structured Order Form (8 cols) */}
        <div className="space-y-5 rounded-lg border border-slate-200 bg-white p-5 lg:col-span-8">
          {/* Section 1: Product */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Package className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">
                {isBn ? "১. প্রোডাক্ট নির্বাচন" : "1. Select Product"}
              </h2>
            </div>

            {products.length === 0 ? (
              <div className="flex items-center justify-between rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <span>
                  {isBn
                    ? "স্টোরে এখনো কোনো প্রোডাক্ট নেই। আগে একটি প্রোডাক্ট যোগ করুন।"
                    : "No products in store yet. Add a product first."}
                </span>
                <Link
                  href="/admin/products/create"
                  className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1.5 font-bold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {isBn ? "প্রোডাক্ট যোগ" : "Add"}
                </Link>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    {isBn ? "প্রোডাক্ট" : "Product"}
                  </label>
                  <select
                    required
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  >
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.title} — {formatBDT(p.price)} (Stock: {p.stock})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    {isBn ? "পরিমাণ" : "Quantity"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Customer & Shipping */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <MapPin className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">
                {isBn ? "২. কাস্টমার ও ডেলিভারি তথ্য" : "2. Customer & Shipping"}
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isBn ? "কাস্টমারের নাম *" : "Customer Name *"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isBn ? "পূর্ণ নাম লিখুন" : "Customer full name"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isBn ? "মোবাইল নম্বর *" : "Phone Number *"}
                </label>
                <input
                  type="tel"
                  required
                  placeholder="01XXXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                {isBn ? "সম্পূর্ণ ঠিকানা *" : "Full Shipping Address *"}
              </label>
              <textarea
                rows={2}
                required
                placeholder={isBn ? "বাসা, রোড, এলাকা, থানা" : "House, Road, Area, Thana"}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isBn ? "শহর / জেলা" : "City"}
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isBn ? "ডেলিভারি এরিয়া" : "Delivery Area"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDeliveryArea("INSIDE_DHAKA");
                      setCity("Dhaka");
                    }}
                    className={`rounded-md border px-3 py-2 text-xs font-bold transition ${
                      deliveryArea === "INSIDE_DHAKA"
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {isBn ? "ঢাকার ভেতরে" : "Inside Dhaka"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryArea("OUTSIDE_DHAKA")}
                    className={`rounded-md border px-3 py-2 text-xs font-bold transition ${
                      deliveryArea === "OUTSIDE_DHAKA"
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {isBn ? "ঢাকার বাইরে" : "Outside Dhaka"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Order Summary Receipt (4 cols) */}
        <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-600 text-white">
                <Receipt className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-950">
                  {isBn ? "অর্ডার সামারি" : "Order Summary"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {isBn ? "ক্যাশ অন ডেলিভারি (COD)" : "Cash on Delivery (COD)"}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span className="truncate pr-2">
                  {selectedProduct
                    ? `${selectedProduct.title} ×${qty}`
                    : isBn
                      ? "প্রোডাক্ট সিলেক্ট হয়নি"
                      : "No product selected"}
                </span>
                <span className="shrink-0 font-semibold text-slate-900">
                  {formatBDT(subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5 text-slate-400" />
                  {isBn ? "ডেলিভারি চার্জ" : "Delivery"}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatBDT(selectedProduct ? deliveryCharge : 0)}
                </span>
              </div>

              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-950">
                <span>{isBn ? "সর্বমোট (COD)" : "Total Payable"}</span>
                <span className="text-indigo-700">{formatBDT(grandTotal)}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || products.length === 0}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PlusCircle className="h-4 w-4" />
            )}
            {submitting
              ? isBn
                ? "অর্ডার তৈরি হচ্ছে..."
                : "Creating Order..."
              : isBn
                ? "COD অর্ডার সেভ করুন"
                : "Create COD Order"}
          </button>
        </div>
      </form>
    </div>
  );
}
