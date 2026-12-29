
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Copy,
  MapPin,
  Package,
  Plus,
  User,
  X,
  Eye,
  ShoppingBag,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

import { formatBDT } from "@/lib/currency";
import type {
  CustomerRiskBadgeType,
  PhoneRiskSummary,
} from "@/lib/customer-risk";
import {
  usePaginatedOrders,
  useUpdateOrderStatus,
} from "@/hooks/useOrders";
import { useLanguage } from "@/providers/LanguageProvider";
import OrderFraudControls from "@/components/admin/OrderFraudControls";

const statuses = [
  "Pending",
  "Processing",
  "Delivered",
  "Cancelled",
] as const;

type OrderStatus = (typeof statuses)[number];

const VALID_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  Pending: ["Processing", "Delivered", "Cancelled"],
  Processing: ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
};

function getAvailableStatusOptions(current: OrderStatus): OrderStatus[] {
  const allowedNext = VALID_STATUS_TRANSITIONS[current] ?? [];
  return [current, ...allowedNext];
}

type Order = {
  _id: string;
  createdAt: string;
  status: OrderStatus;
  isPaid: boolean;
  user?: {
    name?: string;
    email?: string;
  };
  shippingAddress?: {
    name?: string;
    address?: string;
    city?: string;
    phone?: string;
    deliveryArea?: string;
  };
  orderItems?: Array<{
    _id?: string;
    title?: string;
    image?: string;
    price?: number;
    quantity?: number;
    product?:
      | string
      | {
          _id?: string;
          title?: string;
          price?: number;
          images?: Array<{ url?: string }>;
        }
      | null;
  }>;
  paymentMethod?: string;
  subtotal?: number;
  deliveryCharge?: number;
  totalPrice?: number;
  stockDeducted?: boolean;
  customerEmail?: string;
  phoneRisk?: PhoneRiskSummary;
};

function formatDate(date: string) {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function copyText(value: unknown, label: string) {
  const text = String(value ?? "").trim();

  if (!text) {
    toast.error(`${label} is not available`);
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied successfully`);
  } catch {
    toast.error("Could not copy. Please check browser permissions.");
  }
}

function CopyButton({
  value,
  label,
}: {
  value: unknown;
  label: string;
}) {
  return (
    <button
      type="button"
      title={`Copy ${label}`}
      aria-label={`Copy ${label}`}
      onClick={() => copyText(value, label)}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center
        rounded-lg text-muted-foreground transition
        hover:bg-muted hover:text-foreground
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Copy className="h-3.5 w-3.5" />
    </button>
  );
}

function PhoneRiskBadges({
  badges,
}: {
  badges?: CustomerRiskBadgeType[];
}) {
  if (!badges || badges.length === 0) return null;

  const badgeConfig: Record<
    CustomerRiskBadgeType,
    { className: string; icon: React.ReactNode }
  > = {
    "Verified Buyer": {
      className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      icon: <ShieldCheck className="h-3 w-3" />,
    },
    "High Cancel Risk": {
      className: "bg-red-50 text-red-700 ring-red-200",
      icon: <ShieldAlert className="h-3 w-3" />,
    },
    "Multiple Pending": {
      className: "bg-amber-50 text-amber-800 ring-amber-200",
      icon: <AlertTriangle className="h-3 w-3" />,
    },
  };

  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {badges.map((badge) => {
        const cfg = badgeConfig[badge];
        return (
          <span
            key={badge}
            className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${cfg.className}`}
          >
            {cfg.icon}
            {badge}
          </span>
        );
      })}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Pending: "bg-amber-50 text-amber-700 ring-amber-200",
    Processing: "bg-blue-50 text-blue-700 ring-blue-200",
    Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    Cancelled: "bg-red-50 text-red-700 ring-red-200",
  };

  const icons: Record<string, React.ReactNode> = {
    Pending: <Clock3 className="h-3.5 w-3.5" />,
    Processing: <RefreshCw className="h-3.5 w-3.5" />,
    Delivered: <CheckCircle2 className="h-3.5 w-3.5" />,
    Cancelled: <XCircle className="h-3.5 w-3.5" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap
        rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset
        ${styles[status] ?? "bg-muted text-foreground ring-border"}`}
    >
      {icons[status]}
      {status}
    </span>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: unknown;
}) {
  const text = String(value ?? "").trim();

  return (
    <div className="flex min-w-0 items-start justify-between gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 break-words text-sm font-medium">
          {text || "Not provided"}
        </p>
      </div>

      <CopyButton value={text} label={label} />
    </div>
  );
}

export default function AdminOrdersPage() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [repeatOnly, setRepeatOnly] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const {
    data: ordersResponse,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = usePaginatedOrders({
    page,
    limit: 20,
    search: debouncedSearch || undefined,
    status: statusFilter !== "All" ? statusFilter : undefined,
  });

  const orders = (ordersResponse?.data ?? []) as Order[];
  const pagination = ordersResponse?.pagination ?? {
    currentPage: page,
    limit: 20,
    total: orders.length,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: page > 1,
  };
  const totalOrdersCount = ordersResponse?.stats?.totalOrders ?? pagination.total;

  const updateStatusMutation = useUpdateOrderStatus();

  useEffect(() => {
    if (!selectedOrder) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedOrder(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedOrder]);

  const handleStatusChange = (
    orderId: string,
    status: OrderStatus
  ) => {
    updateStatusMutation.mutate(
      { id: orderId, status },
      {
        onSuccess: (result) => {
          toast.success("Order status updated successfully");

          setSelectedOrder((current) =>
            current?._id === orderId
              ? {
                  ...current,
                  status: result.data?.status ?? status,
                  isPaid:
                    typeof result.data?.isPaid === "boolean"
                      ? result.data.isPaid
                      : current.isPaid,
                }
              : current
          );
        },
        onError: (error: Error) => {
          toast.error(
            error.message || "Failed to update order status"
          );
        },
      }
    );
  };

  const phoneOrderCounts = orders.reduce<Record<string, number>>((acc, o) => {
    const p = (o.shippingAddress?.phone || "").replace(/\D/g, "");
    if (p) acc[p] = (acc[p] || 0) + 1;
    return acc;
  }, {});

  const repeatOrderCount = orders.filter((o) => {
    const p = (o.shippingAddress?.phone || "").replace(/\D/g, "");
    return p ? (phoneOrderCounts[p] || 0) > 1 : false;
  }).length;

  const filteredOrders = repeatOnly
    ? orders.filter((o) => {
        const p = (o.shippingAddress?.phone || "").replace(/\D/g, "");
        return p ? (phoneOrderCounts[p] || 0) > 1 : false;
      })
    : orders;

  const getOrderTotals = (order: Order) => {
    const deliveryCharge = Number(order.deliveryCharge ?? 0);
    const total = Number(order.totalPrice ?? 0);

    const subtotal = Number(
      order.subtotal ?? total - deliveryCharge
    );

    return { subtotal, deliveryCharge, total };
  };

  const copyAllDetails = (order: Order) => {
    const { subtotal, deliveryCharge, total } =
      getOrderTotals(order);

    const shipping = order.shippingAddress;

    const items = (order.orderItems ?? [])
      .map(
        (item) =>
          `${item.title || "Product"} | Qty: ${item.quantity ?? 0} | Unit price: ${formatBDT(Number(item.price))} | Total: ${formatBDT(Number(item.price) * Number(item.quantity))}`
      )
      .join("\n");

    const details = [
      `Order ID: ${order._id}`,
      `Date: ${formatDate(order.createdAt)}`,
      `Customer: ${order.user?.name || order.shippingAddress?.name || "Guest Customer"}`,
      `Email: ${order.user?.email || "Guest checkout"}`,
      `Phone: ${shipping?.phone || "Not provided"}`,
      `Address: ${shipping?.address || "Not provided"}`,
      `City: ${shipping?.city || "Not provided"}`,
      `Delivery Area: ${shipping?.deliveryArea === "INSIDE_DHAKA" ? "Inside Dhaka" : shipping?.deliveryArea === "OUTSIDE_DHAKA" ? "Outside Dhaka" : shipping?.deliveryArea || "Not provided"}`,
      `Payment Method: ${order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentMethod || "Not provided"}`,
      `Payment Status: ${order.isPaid ? "Paid" : "Unpaid"}`,
      `Order Status: ${order.status}`,
      "",
      "Order Items:",
      items || "No items",
      "",
      `Subtotal: ${formatBDT(subtotal)}`,
      `Delivery Charge: ${deliveryCharge === 0 ? "Free" : formatBDT(deliveryCharge)}`,
      `Total: ${formatBDT(total)}`,
    ].join("\n");

    void copyText(details, "All order details");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 w-40 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-64 animate-pulse rounded bg-muted" />
        </div>

        <div className="overflow-hidden rounded-2xl border">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-16 animate-pulse border-b bg-muted/30"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Failed to load orders
        </h2>
        <p className="mt-1 text-sm text-red-600">
          Please refresh the page or try again later.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-800 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-5">
      {/* Dark Navy Header Banner (Matches Dashboard & Inventory) */}
      <div className="flex flex-col gap-4 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-600 text-white">
            <ShoppingBag className="h-5 w-5" />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "অর্ডারসমূহ" : "Orders"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "কাস্টমারের সব অর্ডার ট্র্যাক ও ম্যানেজ করুন।"
                : "Manage and track customer orders."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs sm:text-sm">
            <Package className="h-4 w-4 text-emerald-400" />
            <span className="text-slate-300">
              {isBn ? "মোট অর্ডার" : "Total orders"}
            </span>
            <span className="font-bold tabular-nums text-white">
              {totalOrdersCount}
            </span>
          </div>

          <Link
            href="/admin/orders/new"
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-500 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            {isBn ? "ফোন অর্ডার" : "New Order"}
          </Link>
        </div>
      </div>

      {/* Repeat / Duplicate Order Smart Notification Banner */}
      {repeatOrderCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 sm:text-sm">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <p className="font-semibold">
              {isBn
                ? `একই মোবাইল নম্বর থেকে একাধিক অর্ডার (${repeatOrderCount}টি) পাওয়া গেছে — কাস্টমারকে কল করে কনফার্ম করুন।`
                : `${repeatOrderCount} repeat/duplicate orders detected from the same phone number — verify before shipping.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRepeatOnly((prev) => !prev)}
            className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-bold transition ${
              repeatOnly
                ? "bg-[#0F172A] text-white"
                : "border border-amber-400 bg-white text-amber-900 hover:bg-amber-100"
            }`}
          >
            {repeatOnly
              ? isBn
                ? "সব অর্ডার দেখুন"
                : "Show All Orders"
              : isBn
                ? "শুধু রিপিট অর্ডার দেখুন"
                : "Filter Repeat Orders"}
          </button>
        </div>
      )}

      {/* Search and filters */}
      <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={
              isBn
                ? "অর্ডার আইডি, কাস্টমার, ইমেইল বা ফোন দিয়ে খুঁজুন..."
                : "Search order ID, customer, email or phone..."
            }
            className="h-10 w-full rounded-md border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          aria-label="Filter orders by status"
          className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-500"
        >
          <option value="All">{isBn ? "সব স্ট্যাটাস" : "All statuses"}</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Orders table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5">
          <div>
            <h2 className="text-base font-bold text-slate-950">
              {isBn ? "সকল অর্ডার" : "All Orders"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isBn
                ? "যেকোনো অর্ডারে ক্লিক করে বিস্তারিত দেখুন।"
                : "Select any row to view complete order details."}
            </p>
          </div>

          <span className="shrink-0 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {pagination.total} {isBn ? "টি অর্ডার" : "results"}
          </span>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center px-5 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-indigo-50 text-indigo-600">
              <Package className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-900">
              {isBn ? "কোনো অর্ডার পাওয়া যায়নি" : "No orders found"}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {isBn
                ? "সার্চ বা স্ট্যাটাস ফিল্টার পরিবর্তন করে দেখুন অথবা নতুন ফোন অর্ডার যোগ করুন।"
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Clean Card View */}
            <div className="divide-y divide-slate-100 lg:hidden">
              {filteredOrders.map((order) => {
                const p = (order.shippingAddress?.phone || "").replace(
                  /\D/g,
                  ""
                );
                const cnt = p ? phoneOrderCounts[p] || 0 : 0;

                return (
                  <div
                    key={order._id}
                    onClick={() => setSelectedOrder(order)}
                    className="cursor-pointer space-y-3 p-4 transition hover:bg-slate-50/70"
                  >
                    {/* Top Row: ID + Date + Amount */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-extrabold text-[#0F172A]">
                            #{order._id.slice(-8).toUpperCase()}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              order.isPaid
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {order.isPaid
                              ? isBn
                                ? "পেইড"
                                : "Paid"
                              : isBn
                                ? "বাকি (COD)"
                                : "Unpaid"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {formatDate(order.createdAt)} ·{" "}
                          {order.orderItems?.length ?? 0}{" "}
                          {isBn ? "টি পণ্য" : "items"}
                        </p>
                      </div>

                      <p className="text-base font-black tabular-nums text-[#0F172A]">
                        {formatBDT(Number(order.totalPrice))}
                      </p>
                    </div>

                    {/* Customer Info */}
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-xs font-bold text-[#0F172A]">
                            {order.user?.name ||
                              order.shippingAddress?.name ||
                              "Guest Customer"}
                          </p>
                          {cnt > 1 && (
                            <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              {isBn ? `রিপিট (${cnt}x)` : `Repeat (${cnt}x)`}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          {order.shippingAddress?.phone ||
                            order.user?.email ||
                            order.customerEmail ||
                            "Guest checkout"}
                        </p>
                      </div>

                      <select
                        value={order.status}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          handleStatusChange(
                            order._id,
                            e.target.value as Order["status"]
                          )
                        }
                        aria-label="Order status"
                        className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold outline-none"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Bottom Controls: Fraud Check + Block + View */}
                    <div className="flex items-center justify-between gap-2">
                      <OrderFraudControls phone={order.shippingAddress?.phone} />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrder(order);
                        }}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 text-xs font-bold text-[#0F172A] transition hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {isBn ? "দেখুন" : "View"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Clean Table View with Dedicated Fraud Column */}
            <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[1080px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">{isBn ? "অর্ডার" : "Order"}</th>
                  <th className="px-5 py-3.5 font-semibold">{isBn ? "কাস্টমার" : "Customer"}</th>
                  <th className="px-5 py-3.5 font-semibold">{isBn ? "ফ্রড / ঝুঁকি" : "Risk"}</th>
                  <th className="px-5 py-3.5 font-semibold">{isBn ? "তারিখ" : "Date"}</th>
                  <th className="px-5 py-3.5 font-semibold">{isBn ? "মোট টাকা" : "Amount"}</th>
                  <th className="px-5 py-3.5 font-semibold">{isBn ? "পেমেন্ট" : "Payment"}</th>
                  <th className="px-5 py-3.5 font-semibold">{isBn ? "স্ট্যাটাস" : "Status"}</th>
                  <th className="px-5 py-3.5 text-right font-semibold">{isBn ? "বিস্তারিত" : "Details"}</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredOrders.map((order) => (
                  <tr
                    key={order._id}
                    onClick={() => setSelectedOrder(order)}
                    className="cursor-pointer transition hover:bg-muted/30"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted">
                          <Package className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-semibold">
                            #{order._id.slice(-8).toUpperCase()}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {order.orderItems?.length ?? 0}{" "}
                            {isBn ? "টি পণ্য" : "items"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <p className="max-w-44 truncate font-medium">
                          {order.user?.name ||
                            order.shippingAddress?.name ||
                            "Guest Customer"}
                        </p>
                        {(() => {
                          const p = (order.shippingAddress?.phone || "").replace(
                            /\D/g,
                            ""
                          );
                          const cnt = p ? phoneOrderCounts[p] || 0 : 0;
                          if (cnt <= 1) return null;
                          return (
                            <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              {isBn ? `রিপিট (${cnt}x)` : `Repeat (${cnt}x)`}
                            </span>
                          );
                        })()}
                      </div>
                      <p className="mt-0.5 max-w-48 truncate text-xs text-muted-foreground">
                        {order.shippingAddress?.phone ||
                          order.user?.email ||
                          order.customerEmail ||
                          "Guest checkout"}
                      </p>
                      <PhoneRiskBadges badges={order.phoneRisk?.badges} />
                    </td>

                    <td className="px-5 py-4">
                      <OrderFraudControls phone={order.shippingAddress?.phone} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold tabular-nums">
                      {formatBDT(Number(order.totalPrice))}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          order.isPaid
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {order.isPaid
                          ? isBn
                            ? "পেইড"
                            : "Paid"
                          : isBn
                            ? "বাকি (COD)"
                            : "Unpaid"}
                      </span>
                    </td>

                    <td
                      className="px-5 py-4"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <select
                        value={order.status}
                        disabled={
                          updateStatusMutation.isPending ||
                          (VALID_STATUS_TRANSITIONS[order.status]?.length ?? 0) === 0
                        }
                        onChange={(event) =>
                          handleStatusChange(
                            order._id,
                            event.target.value as OrderStatus
                          )
                        }
                        aria-label={`Update status for order ${order._id}`}
                        className="max-w-36 rounded-lg border bg-background px-2.5 py-2 text-xs font-medium outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {getAvailableStatusOptions(order.status).map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedOrder(order);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition hover:bg-muted"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {isBn ? "দেখুন" : "View"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/20 px-5 py-3">
          <p className="text-xs text-muted-foreground">
            {isBn
              ? `পৃষ্ঠা ${pagination.currentPage} / ${pagination.totalPages} · মোট ${pagination.total}টির মধ্যে ${filteredOrders.length}টি অর্ডার`
              : `Page ${pagination.currentPage} of ${pagination.totalPages} · Showing ${filteredOrders.length} of ${pagination.total} orders`}
          </p>

          {pagination.totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border bg-background px-3 py-1.5 text-xs font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                type="button"
                disabled={!pagination.hasNextPage || isFetching}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-lg border bg-background px-3 py-1.5 text-xs font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Order details modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border bg-background shadow-2xl sm:max-h-[90dvh] sm:rounded-2xl"
          >
            {/* Modal header */}
            <div className="flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="order-modal-title"
                    className="text-xl font-bold tracking-tight"
                  >
                    Order Details
                  </h2>
                  <StatusBadge status={selectedOrder.status} />
                </div>

                <p className="mt-1 break-all text-sm text-muted-foreground">
                  #{selectedOrder._id}
                </p>

                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {formatDate(selectedOrder.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal content */}
            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
              {/* Copy all */}
              <button
                type="button"
                onClick={() => copyAllDetails(selectedOrder)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                <Copy className="h-4 w-4" />
                Copy All Order Details
              </button>

              {/* Customer and shipping */}
              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-xl border p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-semibold">Customer Information</h3>
                  </div>

                  <div className="divide-y">
                    <DetailRow
                      label="Customer Name"
                      value={
                        selectedOrder.user?.name ||
                        selectedOrder.shippingAddress?.name ||
                        "Guest Customer"
                      }
                    />
                    <DetailRow
                      label="Email Address"
                      value={
                        selectedOrder.user?.email ||
                        selectedOrder.customerEmail ||
                        "Guest checkout"
                      }
                    />
                  </div>
                </div>

                <div className="rounded-xl border p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-semibold">Shipping Information</h3>
                  </div>

                  <div className="divide-y">
                    <DetailRow
                      label="Phone Number"
                      value={selectedOrder.shippingAddress?.phone}
                    />
                    <DetailRow
                      label="Full Address"
                      value={selectedOrder.shippingAddress?.address}
                    />
                    <DetailRow
                      label="City"
                      value={selectedOrder.shippingAddress?.city}
                    />
                    <DetailRow
                      label="Delivery Area"
                      value={
                        selectedOrder.shippingAddress?.deliveryArea === "INSIDE_DHAKA"
                          ? "Inside Dhaka"
                          : selectedOrder.shippingAddress?.deliveryArea === "OUTSIDE_DHAKA"
                            ? "Outside Dhaka"
                            : selectedOrder.shippingAddress?.deliveryArea
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Phone Order History & Customer Risk */}
              {selectedOrder.phoneRisk && (
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">
                        Phone Order History &amp; Risk
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Lifetime order history for{" "}
                        {selectedOrder.phoneRisk.normalizedPhone}
                      </p>
                    </div>
                    <PhoneRiskBadges badges={selectedOrder.phoneRisk.badges} />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div className="rounded-lg border bg-background px-3 py-2">
                      <p className="text-[11px] text-muted-foreground">Total</p>
                      <p className="text-base font-bold tabular-nums">
                        {selectedOrder.phoneRisk.totalOrders}
                      </p>
                    </div>
                    <div className="rounded-lg border bg-background px-3 py-2">
                      <p className="text-[11px] text-muted-foreground">
                        Delivered
                      </p>
                      <p className="text-base font-bold tabular-nums text-emerald-700">
                        {selectedOrder.phoneRisk.deliveredCount}
                      </p>
                    </div>
                    <div className="rounded-lg border bg-background px-3 py-2">
                      <p className="text-[11px] text-muted-foreground">
                        Pending
                      </p>
                      <p className="text-base font-bold tabular-nums text-amber-700">
                        {selectedOrder.phoneRisk.pendingCount}
                      </p>
                    </div>
                    <div className="rounded-lg border bg-background px-3 py-2">
                      <p className="text-[11px] text-muted-foreground">
                        Cancelled
                      </p>
                      <p className="text-base font-bold tabular-nums text-red-700">
                        {selectedOrder.phoneRisk.cancelledCount}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Order items */}
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold">
                    Order Items ({selectedOrder.orderItems?.length ?? 0})
                  </h3>
                </div>

                <div className="divide-y rounded-xl border">
                  {selectedOrder.orderItems?.map((item, index) => {
                    const populatedProduct =
                      item.product && typeof item.product === "object"
                        ? item.product
                        : null;

                    const image =
                      item.image || populatedProduct?.images?.[0]?.url || "";

                    const productKey =
                      populatedProduct?._id ||
                      (typeof item.product === "string" ? item.product : "");

                    const quantity = Number(item.quantity ?? 0);
                    const price = Number(item.price ?? 0);

                    return (
                      <div
                        key={`${selectedOrder._id}-${item._id || productKey || index}`}
                        className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4"
                      >
                        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                          {image ? (
                            <Image
                              src={image}
                              alt={item.title || "Product"}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          ) : (
                            <Package className="h-6 w-6 text-muted-foreground" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-semibold">
                            {item.title || "Product"}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatBDT(price)} × {quantity}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-bold tabular-nums">
                          {formatBDT(price * quantity)}
                        </p>
                      </div>
                    );
                  })}

                  {!selectedOrder.orderItems?.length && (
                    <p className="p-5 text-sm text-muted-foreground">
                      No order items found.
                    </p>
                  )}
                </div>
              </div>

              {/* Payment and totals */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl border p-4">
                  <h3 className="mb-3 font-semibold">Payment Information</h3>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-muted-foreground">
                        Payment Method
                      </span>
                      <span className="text-right font-medium">
                        {selectedOrder.paymentMethod === "COD"
                          ? "Cash on Delivery"
                          : selectedOrder.paymentMethod || "N/A"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-muted-foreground">
                        Payment Status
                      </span>
                      <span
                        className={`font-semibold ${
                          selectedOrder.isPaid
                            ? "text-emerald-600"
                            : "text-amber-600"
                        }`}
                      >
                        {selectedOrder.isPaid ? "Paid" : "Unpaid"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border bg-muted/20 p-4">
                  <h3 className="mb-3 font-semibold">Order Summary</h3>

                  {(() => {
                    const { subtotal, deliveryCharge, total } =
                      getOrderTotals(selectedOrder);

                    return (
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between gap-3">
                          <span className="text-muted-foreground">
                            Subtotal
                          </span>
                          <span className="font-medium tabular-nums">
                            {formatBDT(subtotal)}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3">
                          <span className="text-muted-foreground">
                            Delivery Charge
                          </span>
                          <span className="font-medium tabular-nums">
                            {deliveryCharge === 0
                              ? "Free"
                              : formatBDT(deliveryCharge)}
                          </span>
                        </div>

                        <div className="flex justify-between gap-3 border-t pt-3">
                          <span className="font-semibold">Total</span>
                          <span className="text-lg font-bold tabular-nums">
                            {formatBDT(total)}
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Modal status update */}
              <div className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-semibold">Update Order Status</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Updating status saves immediately to the order record.
                  </p>
                </div>

                <select
                  value={selectedOrder.status}
                  disabled={
                    updateStatusMutation.isPending ||
                    (VALID_STATUS_TRANSITIONS[selectedOrder.status]?.length ?? 0) === 0
                  }
                  onChange={(event) =>
                    handleStatusChange(
                      selectedOrder._id,
                      event.target.value as OrderStatus
                    )
                  }
                  aria-label="Update selected order status"
                  className="h-10 rounded-xl border bg-background px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {getAvailableStatusOptions(selectedOrder.status).map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex items-center justify-between gap-3 border-t bg-muted/20 px-5 py-4 sm:px-6">
              <p className="hidden text-xs text-muted-foreground sm:block">
                Copy individual fields or all order information.
              </p>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="ml-auto rounded-xl border bg-background px-5 py-2.5 text-sm font-semibold transition hover:bg-muted"
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
