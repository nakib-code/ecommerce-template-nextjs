"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, Truck } from "lucide-react";
import { toast } from "sonner";

import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface OrderDetail {
  _id: string;
  createdAt: string;
  status: string;
  isPaid: boolean;
  paymentMethod?: string;
  subtotal?: number;
  deliveryCharge?: number;
  totalPrice: number;
  shippingAddress?: {
    name?: string;
    phone?: string;
    address?: string;
    city?: string;
    deliveryArea?: string;
  };
  orderItems: Array<{
    title: string;
    quantity: number;
    price: number;
  }>;
}

export default function OrderInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [dispatching, setDispatching] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/orders/${id}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        setOrder(json.data || json.order || null);
      })
      .catch(() => toast.error("Failed to load invoice"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCourier = async (provider: "steadfast" | "pathao") => {
    setDispatching(provider);
    try {
      const res = await fetch("/api/admin/orders/courier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: id, provider }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Courier dispatch failed");
      }
      toast.success(
        `Sent to ${provider.toUpperCase()}! Tracking: ${json.data.trackingCode || json.data.consignmentId}`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Courier dispatch failed"
      );
    } finally {
      setDispatching(null);
    }
  };

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading invoice...</div>;
  }

  if (!order) {
    return (
      <div className="p-6 text-sm text-red-600">
        Order not found.{" "}
        <Link href="/admin/orders" className="underline">
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Action Toolbar (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-black"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={dispatching !== null}
            onClick={() => void handleCourier("steadfast")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Truck className="h-3.5 w-3.5" />
            {dispatching === "steadfast" ? "Sending..." : "Send to Steadfast"}
          </button>

          <button
            type="button"
            disabled={dispatching !== null}
            onClick={() => void handleCourier("pathao")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            <Truck className="h-3.5 w-3.5" />
            {dispatching === "pathao" ? "Sending..." : "Send to Pathao"}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-black px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Label / Invoice
          </button>
        </div>
      </div>

      {/* Printable Invoice / Thermal Label Card */}
      <div className="rounded-lg border border-slate-200 bg-white p-6 print:border-0 print:p-0">
        <div className="flex items-start justify-between border-b pb-4">
          <div>
            <h1 className="text-xl font-black tracking-tight">
              {isBn ? "ইনভয়েস" : "INVOICE"}
            </h1>
            <p className="mt-0.5 font-mono text-xs text-slate-500">
              Order #{order._id.slice(-8).toUpperCase()}
            </p>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p>{new Date(order.createdAt).toLocaleDateString("en-GB")}</p>
            <p className="mt-1 font-bold uppercase text-slate-900">
              {order.isPaid ? "PAID" : `COD — ${formatBDT(order.totalPrice)}`}
            </p>
          </div>
        </div>

        {/* Shipping Info */}
        <div className="border-b py-4 text-sm">
          <p className="text-xs font-bold uppercase text-slate-400">
            Deliver To
          </p>
          <p className="mt-1 font-bold text-slate-950">
            {order.shippingAddress?.name || "Customer"}
          </p>
          <p className="font-mono text-xs font-semibold text-slate-700">
            Phone: {order.shippingAddress?.phone || "N/A"}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {order.shippingAddress?.address}, {order.shippingAddress?.city}
          </p>
        </div>

        {/* Items */}
        <table className="w-full py-4 text-left text-xs">
          <thead className="border-b text-slate-500">
            <tr>
              <th className="py-2">Item</th>
              <th className="py-2 text-center">Qty</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {order.orderItems.map((item, idx) => (
              <tr key={`${item.title}-${idx}`}>
                <td className="py-2.5 font-medium text-slate-900">
                  {item.title}
                </td>
                <td className="py-2.5 text-center">{item.quantity}</td>
                <td className="py-2.5 text-right font-semibold">
                  {formatBDT(item.price * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="mt-3 space-y-1 border-t pt-3 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Delivery Charge</span>
            <span>{formatBDT(order.deliveryCharge ?? 0)}</span>
          </div>
          <div className="flex justify-between text-base font-extrabold text-slate-950">
            <span>Total Payable</span>
            <span>{formatBDT(order.totalPrice)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
