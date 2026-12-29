"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import { validateComboOrderItems } from "@/lib/combo";
import { formatBDT } from "@/lib/currency";
import { fetchProductsByIds } from "@/lib/fetch-products-by-ids";
import { isValidPhoneNumber } from "@/lib/order-validation";
import { isStaffRole } from "@/lib/roles";
import {
  trackAddPaymentInfo,
  trackBeginCheckout,
  trackPurchase,
} from "@/lib/marketing/tracker";
import {
  calculateDeliveryDetails,
  DEFAULT_DELIVERY_SETTINGS,
  normalizeDeliverySettings,
  type DeliverySettingsData,
} from "@/lib/delivery";
import { useLanguage } from "@/providers/LanguageProvider";
import { useCartHydrated, useCartStore } from "@/store/useCartStore";
import { useCreateOrder } from "@/hooks/useOrders";
import { OrderApiError, requestOrderOtp } from "@/service/order/order.api";
import type { CreateOrderPayload, DeliveryArea } from "@/types/order";

function generateIdempotencyKey(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return `ord_${globalThis.crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `ord_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 14)}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const { data: session, status: sessionStatus } = useSession();
  const hydrated = useCartHydrated();
  const {
    cart,
    comboBundles,
    getTotalPrice,
    clearCart,
    syncCartWithProducts,
  } = useCartStore();
  const createOrderMutation = useCreateOrder();
  const cartIdsKey = Array.from(
    new Set([
      ...cart.map((item) => item._id),
      ...comboBundles.flatMap((bundle) =>
        bundle.items.map((entry) => entry.product._id)
      ),
    ])
  ).join(",");

  const [shipping, setShipping] = useState({
    name: "",
    address: "",
    city: "",
    phone: "",
    email: "",
  });

  const [showCheckoutEmail, setShowCheckoutEmail] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings/checkout")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data?.showCheckoutEmail) {
          setShowCheckoutEmail(true);
        }
      })
      .catch(() => {});
  }, []);

  const [deliveryArea, setDeliveryArea] =
    useState<DeliveryArea>("INSIDE_DHAKA");

  const [deliverySettings, setDeliverySettings] =
    useState<DeliverySettingsData | null>(null);

  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState(false);
  const [settingsRetryCount, setSettingsRetryCount] = useState(0);
  const [website, setWebsite] = useState("");
  const [requiresEmailOtp, setRequiresEmailOtp] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState("");
  const beginCheckoutTrackedRef = useRef(false);
  const idempotencyKeyRef = useRef<string | null>(null);
  const lastFingerprintRef = useRef<string>("");

  // Track begin_checkout once when checkout loads with items (guests and signed-in users)
  useEffect(() => {
    if (
      !hydrated ||
      (cart.length === 0 && comboBundles.length === 0) ||
      beginCheckoutTrackedRef.current
    ) {
      return;
    }

    beginCheckoutTrackedRef.current = true;
    trackBeginCheckout(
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
  }, [hydrated, cart, comboBundles, getTotalPrice]);

  // Load delivery charges from Store Settings API.
  useEffect(() => {
    let cancelled = false;

    async function loadDeliverySettings() {
      try {
        setSettingsLoading(true);
        setSettingsError(false);

        const response = await fetch("/api/settings/delivery", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error("Could not load delivery settings");
        }

        const settings = normalizeDeliverySettings(result.data);

        if (!cancelled) {
          setDeliverySettings(settings);
        }
      } catch (error) {
        console.error("Delivery settings error:", error);

        if (!cancelled) {
          setSettingsError(true);
        }
      } finally {
        if (!cancelled) {
          setSettingsLoading(false);
        }
      }
    }

    loadDeliverySettings();

    return () => {
      cancelled = true;
    };
  }, [settingsRetryCount]);

  // Validate persisted cart prices and stock against the database
  useEffect(() => {
    if (!hydrated || !cartIdsKey) {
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
              "Cart prices and stock were updated to match current store inventory."
            );
          }
        }
      } catch {
        // Server still re-validates prices and stock on order submission
      }
    }

    void validateCart();

    return () => {
      cancelled = true;
    };
  }, [hydrated, cartIdsKey, syncCartWithProducts]);

  const activeCart = hydrated ? cart : [];
  const activeComboBundles = hydrated ? comboBundles : [];
  const hasOrderItems =
    activeCart.length > 0 || activeComboBundles.length > 0;
  const subtotal = hydrated ? getTotalPrice() : 0;
  const comboRule = validateComboOrderItems(activeCart);

  const effectiveSettings = deliverySettings ?? DEFAULT_DELIVERY_SETTINGS;
  const deliveryDetails = calculateDeliveryDetails(
    subtotal,
    deliveryArea,
    effectiveSettings
  );

  const isFreeDelivery = deliveryDetails.isFreeDelivery;
  const deliveryCharge = deliveryDetails.deliveryCharge;
  const meetsMinimumOrder = deliveryDetails.meetsMinimumOrder;
  const minimumOrderShortfall = deliveryDetails.minimumOrderShortfall;

  const total = subtotal + deliveryCharge;

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setShipping((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSendOtp = async () => {
    if (!isValidPhoneNumber(shipping.phone)) {
      toast.error(
        "Please enter a valid Bangladesh mobile number first (e.g., 017XXXXXXXX)."
      );
      return;
    }

    const emailTrimmed = verificationEmail.trim().toLowerCase();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTrimmed)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    try {
      setSendingOtp(true);
      const res = await requestOrderOtp({
        phone: shipping.phone.trim(),
        email: emailTrimmed,
      });
      setOtpSent(true);
      setDevOtpHint(res.devOtp || "");
      toast.success(res.message);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to send verification code."
      );
    } finally {
      setSendingOtp(false);
    }
  };

  const handleOrderSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!hasOrderItems) {
      toast.error("Your cart is empty");
      return;
    }

    if (!comboRule.isValid) {
      toast.error(
        comboRule.message ||
          "Combo-exclusive items require at least 3 combo items in your order."
      );
      return;
    }

    if (!deliverySettings || settingsError || settingsLoading) {
      toast.error("Delivery settings are unavailable. Please try again.");
      return;
    }

    if (!meetsMinimumOrder) {
      toast.error(
        `Minimum order amount is ${formatBDT(
          deliverySettings.minimumOrderAmount
        )}.`
      );
      return;
    }

    if (!isValidPhoneNumber(shipping.phone)) {
      toast.error(
        "Please enter a valid Bangladesh mobile number (e.g., 017XXXXXXXX or +88017XXXXXXXX)."
      );
      return;
    }

    if (!shipping.address.trim()) {
      toast.error("Address required");
      return;
    }

    if (!shipping.city.trim()) {
      toast.error("City required");
      return;
    }

    if (requiresEmailOtp) {
      const emailTrimmed = verificationEmail.trim().toLowerCase();
      if (
        !emailTrimmed ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTrimmed)
      ) {
        toast.error("Please enter a valid email address for verification.");
        return;
      }

      if (!/^\d{6}$/.test(otpCode.trim())) {
        toast.error("Please enter the 6-digit verification code sent to your email.");
        return;
      }
    }

    const checkoutItemsSnapshot = [
      ...activeCart.map((item) => ({
        item_id: item._id,
        item_name: item.title,
        price: item.price,
        quantity: item.quantity,
      })),
      ...activeComboBundles.flatMap((bundle) =>
        bundle.items.map((entry) => ({
          item_id: entry.product._id,
          item_name: entry.product.title,
          price: entry.product.price,
          quantity: entry.quantity,
        }))
      ),
    ];

    trackAddPaymentInfo(checkoutItemsSnapshot, total, "COD");

    const currentFingerprint = JSON.stringify({
      items: activeCart.map((item) => [item._id, item.quantity]),
      bundles: activeComboBundles.map((b) =>
        b.items.map((e) => [e.product._id, e.quantity])
      ),
      address: shipping.address.trim(),
      city: shipping.city.trim(),
      phone: shipping.phone.trim(),
      deliveryArea,
    });

    if (
      !idempotencyKeyRef.current ||
      lastFingerprintRef.current !== currentFingerprint
    ) {
      lastFingerprintRef.current = currentFingerprint;
      idempotencyKeyRef.current = generateIdempotencyKey();
    }

    const customerName =
      shipping.name.trim() || session?.user?.name?.trim() || "";

    const payload: CreateOrderPayload = {
      items: activeCart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      })),
      ...(activeComboBundles.length > 0
        ? {
            comboBundles: activeComboBundles.map((bundle) => ({
              bundleId: bundle.bundleId,
              items: bundle.items.map((entry) => ({
                product: entry.product._id,
                quantity: entry.quantity,
              })),
            })),
          }
        : {}),
      shippingAddress: {
        ...(customerName ? { name: customerName } : {}),
        address: shipping.address.trim(),
        city: shipping.city.trim(),
        phone: shipping.phone.trim(),
        deliveryArea,
      },
      paymentMethod: "COD",
      idempotencyKey: idempotencyKeyRef.current,
      ...(website ? { website } : {}),
      ...(verificationEmail.trim()
        ? { email: verificationEmail.trim().toLowerCase() }
        : {}),
      ...(requiresEmailOtp && otpCode.trim()
        ? { otpCode: otpCode.trim() }
        : {}),
    };

    createOrderMutation.mutate(payload, {
      onSuccess: (result) => {
        const order = result.data;

        if (!order?._id) {
          toast.error("Order created but order ID is missing");
          return;
        }

        // Fire purchase conversion strictly after confirmed order creation
        // with the exact server-generated event_id for Meta Pixel / CAPI deduplication
        const confirmedItems =
          Array.isArray(order.orderItems) && order.orderItems.length > 0
            ? order.orderItems.map((item) => ({
                item_id: String(item.product),
                item_name: item.title,
                price: item.price,
                quantity: item.quantity,
              }))
            : checkoutItemsSnapshot;

        trackPurchase({
          orderId: order._id,
          value:
            typeof order.totalPrice === "number" ? order.totalPrice : total,
          shipping:
            typeof order.deliveryCharge === "number"
              ? order.deliveryCharge
              : deliveryCharge,
          paymentType: "COD",
          items: confirmedItems,
          eventId: result.trackingEventId,
        });

        toast.success("Order placed successfully!");
        idempotencyKeyRef.current = null;
        lastFingerprintRef.current = "";
        setRequiresEmailOtp(false);
        setOtpCode("");
        setOtpSent(false);
        setDevOtpHint("");
        clearCart();

        if (sessionStatus === "authenticated") {
          const isStaff = isStaffRole(session?.user?.role);
          router.push(isStaff ? "/admin/orders" : `/user/orders/${order._id}`);
        } else {
          router.push(`/cart/success?order_id=${encodeURIComponent(order._id)}`);
        }
      },
      onError: (error) => {
        if (error instanceof OrderApiError && error.requiresEmailOtp) {
          setRequiresEmailOtp(true);
          setVerificationEmail(
            (previous) => previous || session?.user?.email || ""
          );
        }
        toast.error(error.message || "Order failed");
      },
    });
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#FAF9F6]">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  const isSubmitDisabled =
    createOrderMutation.isPending ||
    !hasOrderItems ||
    !comboRule.isValid ||
    settingsLoading ||
    settingsError ||
    !deliverySettings ||
    !meetsMinimumOrder;

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24 lg:pb-12">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Top Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link
              href="/cart"
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#0F172A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isBn ? "কার্টে ফিরে যান" : "Back to Cart"}
            </Link>
            <h1 className="text-xl font-black tracking-tight text-[#0F172A] sm:text-2xl">
              {isBn ? "চেকআউট" : "Checkout"}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              {isBn
                ? "ক্যাশ অন ডেলিভারি — কোনো অ্যাকাউন্ট ছাড়াই দ্রুত অর্ডার করুন"
                : "Fast Cash on Delivery — no account required"}
            </p>
          </div>

          {sessionStatus === "unauthenticated" && (
            <Link
              href="/login?callbackUrl=/checkout"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#0F172A] hover:text-[#0F172A]"
            >
              {isBn
                ? "অর্ডার হিস্ট্রি রাখতে লগইন করুন"
                : "Sign in to save order history"}
            </Link>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* LEFT: Unified Fast 1-Step Checkout Form */}
          <form
            id="checkout-form"
            onSubmit={handleOrderSubmit}
            className="space-y-5 lg:col-span-7 xl:col-span-8"
          >
            {/* Invisible anti-bot honeypot field */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </div>

            {/* Unified Card: Shipping + Delivery Area + COD */}
            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
              {/* Step 1: Shipping Info */}
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0F172A] text-xs font-bold text-white">
                  1
                </span>
                <h2 className="text-base font-extrabold text-[#0F172A] sm:text-lg">
                  {isBn ? "ডেলিভারি তথ্য" : "Shipping Information"}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-xs font-bold text-slate-700 sm:text-sm"
                  >
                    {isBn ? "আপনার নাম" : "Full Name"}
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={shipping.name}
                    onChange={handleInputChange}
                    placeholder={
                      session?.user?.name ||
                      (isBn ? "আপনার পুরো নাম লিখুন" : "Your full name")
                    }
                    autoComplete="name"
                    maxLength={100}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-[#0F172A] outline-none transition focus:border-[#0F172A] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1.5 block text-xs font-bold text-slate-700 sm:text-sm"
                  >
                    {isBn ? "মোবাইল নম্বর *" : "Mobile Number *"}
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    value={shipping.phone}
                    onChange={handleInputChange}
                    placeholder="017XXXXXXXX"
                    autoComplete="tel"
                    required
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-[#0F172A] outline-none transition focus:border-[#0F172A] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="address"
                    className="mb-1.5 block text-xs font-bold text-slate-700 sm:text-sm"
                  >
                    {isBn ? "সম্পূর্ণ ঠিকানা *" : "Full Address *"}
                  </label>
                  <input
                    id="address"
                    name="address"
                    type="text"
                    value={shipping.address}
                    onChange={handleInputChange}
                    placeholder={
                      isBn
                        ? "বাসা নং, রোড নং, এলাকা, থানা..."
                        : "House, Road, Area"
                    }
                    autoComplete="street-address"
                    required
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-[#0F172A] outline-none transition focus:border-[#0F172A] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="city"
                    className="mb-1.5 block text-xs font-bold text-slate-700 sm:text-sm"
                  >
                    {isBn ? "শহর / জেলা *" : "City / District *"}
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={shipping.city}
                    onChange={handleInputChange}
                    placeholder={isBn ? "যেমন: ঢাকা, চট্টগ্রাম, সিলেট" : "Dhaka"}
                    autoComplete="address-level2"
                    required
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-[#0F172A] outline-none transition focus:border-[#0F172A] focus:bg-white"
                  />
                </div>

                {showCheckoutEmail && (
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-xs font-bold text-slate-700 sm:text-sm"
                    >
                      {isBn
                        ? "ইমেইল (অপশনাল — অর্ডার আপডেটের জন্য)"
                        : "Email (Optional — for order updates)"}
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={shipping.email}
                      onChange={handleInputChange}
                      placeholder={
                        isBn ? "example@email.com (না দিলেও চলবে)" : "you@example.com"
                      }
                      autoComplete="email"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 text-sm text-[#0F172A] outline-none transition focus:border-[#0F172A] focus:bg-white"
                    />
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="my-5 border-t border-slate-100" />

              {/* Step 2: Delivery Area (Compact 2-Column Selector) */}
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0F172A] text-xs font-bold text-white">
                    2
                  </span>
                  <h2 className="text-base font-extrabold text-[#0F172A] sm:text-lg">
                    {isBn ? "ডেলিভারি এরিয়া" : "Delivery Area"}
                  </h2>
                </div>
                {deliverySettings && (
                  <span className="text-[11px] font-medium text-slate-500">
                    {isBn ? "সময়:" : "Est."} {deliverySettings.estimatedDeliveryTime}
                  </span>
                )}
              </div>

              {settingsLoading ? (
                <p className="text-xs text-slate-500">
                  {isBn
                    ? "ডেলিভারি চার্জ লোড হচ্ছে..."
                    : "Loading delivery charges..."}
                </p>
              ) : settingsError || !deliverySettings ? (
                <div className="flex flex-col gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 sm:flex-row sm:items-center sm:justify-between">
                  <span>
                    {isBn
                      ? "ডেলিভারি চার্জ লোড করা যায়নি। আবার চেষ্টা করুন।"
                      : "Unable to load delivery charges. Please retry."}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSettingsRetryCount((count) => count + 1)}
                    className="w-fit shrink-0 rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                  >
                    {isBn ? "আবার চেষ্টা করুন" : "Retry"}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    <label
                      className={`flex cursor-pointer flex-col justify-between gap-1.5 rounded-lg border p-3 transition sm:flex-row sm:items-center sm:p-3.5 ${
                        deliveryArea === "INSIDE_DHAKA"
                          ? "border-[#0F172A] bg-slate-50 ring-1 ring-[#0F172A]"
                          : "border-slate-200 bg-white hover:border-slate-400"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="deliveryArea"
                          value="INSIDE_DHAKA"
                          checked={deliveryArea === "INSIDE_DHAKA"}
                          onChange={() => setDeliveryArea("INSIDE_DHAKA")}
                          className="h-4 w-4 accent-[#0F172A]"
                        />
                        <span className="text-xs font-bold text-[#0F172A] sm:text-sm">
                          {isBn ? "ঢাকার ভেতরে" : "Inside Dhaka"}
                        </span>
                      </span>
                      <span className="pl-6 text-xs font-black text-[#0F172A] sm:pl-0 sm:text-sm">
                        {deliverySettings.deliveryChargeEnabled
                          ? formatBDT(deliverySettings.insideDhakaCharge)
                          : isBn
                            ? "ফ্রি"
                            : "Free"}
                      </span>
                    </label>

                    <label
                      className={`flex cursor-pointer flex-col justify-between gap-1.5 rounded-lg border p-3 transition sm:flex-row sm:items-center sm:p-3.5 ${
                        deliveryArea === "OUTSIDE_DHAKA"
                          ? "border-[#0F172A] bg-slate-50 ring-1 ring-[#0F172A]"
                          : "border-slate-200 bg-white hover:border-slate-400"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="deliveryArea"
                          value="OUTSIDE_DHAKA"
                          checked={deliveryArea === "OUTSIDE_DHAKA"}
                          onChange={() => setDeliveryArea("OUTSIDE_DHAKA")}
                          className="h-4 w-4 accent-[#0F172A]"
                        />
                        <span className="text-xs font-bold text-[#0F172A] sm:text-sm">
                          {isBn ? "ঢাকার বাইরে" : "Outside Dhaka"}
                        </span>
                      </span>
                      <span className="pl-6 text-xs font-black text-[#0F172A] sm:pl-0 sm:text-sm">
                        {deliverySettings.deliveryChargeEnabled
                          ? formatBDT(deliverySettings.outsideDhakaCharge)
                          : isBn
                            ? "ফ্রি"
                            : "Free"}
                      </span>
                    </label>
                  </div>

                  {!deliverySettings.deliveryChargeEnabled ? (
                    <p className="text-xs font-medium text-emerald-700">
                      {isBn
                        ? "সব অর্ডারে ফ্রি ডেলিভারি চলছে!"
                        : "Free delivery is currently enabled for all orders."}
                    </p>
                  ) : (
                    deliverySettings.freeDeliveryEnabled && (
                      <p className="text-xs font-medium text-emerald-700">
                        {deliverySettings.freeDeliveryThreshold > 0
                          ? isBn
                            ? `${formatBDT(deliverySettings.freeDeliveryThreshold)} বা তার বেশি অর্ডারে ফ্রি ডেলিভারি।`
                            : `Free delivery on orders of ${formatBDT(deliverySettings.freeDeliveryThreshold)} or more.`
                          : isBn
                            ? "ফ্রি ডেলিভারি চালু আছে।"
                            : "Free delivery is currently enabled."}
                      </p>
                    )
                  )}
                </div>
              )}

              {/* Divider */}
              <div className="my-5 border-t border-slate-100" />

              {/* Step 3: Payment Method (Clean Subtle COD Card) */}
              <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-xs font-extrabold text-emerald-950 sm:text-sm">
                      {isBn
                        ? "ক্যাশ অন ডেলিভারি (COD)"
                        : "Cash on Delivery (COD)"}
                    </p>
                    <p className="text-[11px] text-emerald-800">
                      {isBn
                        ? "পণ্য হাতে পেয়ে দেখে টাকা পরিশোধ করুন"
                        : "Inspect your order and pay at your doorstep"}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  {isBn ? "সিলেক্টেড" : "Selected"}
                </span>
              </div>
            </section>

            {/* Alerts */}
            {!comboRule.isValid && activeCart.length > 0 && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 sm:text-sm">
                <p className="font-bold">{comboRule.message}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs font-bold">
                  <Link href="/combo" className="underline underline-offset-4">
                    {isBn ? "আরও কম্বো আইটেম যোগ করুন" : "Add more combo items"}
                  </Link>
                  <Link href="/cart" className="underline underline-offset-4">
                    {isBn ? "কার্ট এডিট করুন" : "Edit cart"}
                  </Link>
                </div>
              </div>
            )}

            {deliverySettings &&
              deliverySettings.minimumOrderAmount > 0 &&
              !meetsMinimumOrder &&
              hasOrderItems && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 sm:text-sm">
                  {isBn ? (
                    <>
                      সর্বনিম্ন অর্ডার{" "}
                      <span className="font-bold">
                        {formatBDT(deliverySettings.minimumOrderAmount)}
                      </span>
                      । অর্ডার করতে আরও{" "}
                      <span className="font-bold">
                        {formatBDT(minimumOrderShortfall)}
                      </span>{" "}
                      যোগ করুন।
                    </>
                  ) : (
                    <>
                      Minimum order amount is{" "}
                      <span className="font-bold">
                        {formatBDT(deliverySettings.minimumOrderAmount)}
                      </span>
                      . Add{" "}
                      <span className="font-bold">
                        {formatBDT(minimumOrderShortfall)}
                      </span>{" "}
                      more to place your order.
                    </>
                  )}
                </div>
              )}

            {requiresEmailOtp && (
              <section className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 shadow-xs sm:p-5">
                <h2 className="text-sm font-bold text-amber-950 sm:text-base">
                  {isBn
                    ? "ইমেইল ভেরিফিকেশন প্রয়োজন"
                    : "Email Verification Required"}
                </h2>
                <p className="mt-1 text-xs text-amber-900">
                  {isBn
                    ? "নিরাপত্তার জন্য আপনার ইমেইলে ৬ সংখ্যার কোড পাঠিয়ে ভেরিফাই করুন।"
                    : "Please verify your email with a 6-digit code to complete this order."}
                </p>

                <div className="mt-3.5 space-y-3">
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id="verificationEmail"
                      name="verificationEmail"
                      type="email"
                      value={verificationEmail}
                      onChange={(event) =>
                        setVerificationEmail(event.target.value)
                      }
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      className="h-10 min-w-0 flex-1 rounded-lg border border-amber-300 bg-white px-3 text-sm outline-none transition focus:border-[#0F172A]"
                    />
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={sendingOtp}
                      className="h-10 shrink-0 rounded-lg bg-amber-900 px-4 text-xs font-bold text-white transition hover:bg-amber-950 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {sendingOtp
                        ? isBn
                          ? "পাঠানো হচ্ছে..."
                          : "Sending..."
                        : otpSent
                          ? isBn
                            ? "আবার পাঠান"
                            : "Resend Code"
                          : isBn
                            ? "কোড পাঠান"
                            : "Send 6-Digit Code"}
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="otpCode"
                      className="mb-1 block text-xs font-bold text-amber-950"
                    >
                      {isBn ? "৬ সংখ্যার কোড" : "6-Digit Verification Code"}
                    </label>
                    <input
                      id="otpCode"
                      name="otpCode"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpCode}
                      onChange={(event) =>
                        setOtpCode(
                          event.target.value.replace(/\D/g, "").slice(0, 6)
                        )
                      }
                      placeholder="123456"
                      required
                      className="h-10 w-full rounded-lg border border-amber-300 bg-white px-3 text-sm tracking-widest outline-none transition focus:border-[#0F172A]"
                    />
                  </div>

                  {devOtpHint && (
                    <p className="rounded-md bg-white/80 px-3 py-2 text-xs font-medium text-amber-900">
                      Dev OTP:{" "}
                      <span className="font-mono font-bold">{devOtpHint}</span>
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Desktop Submit Button */}
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="hidden h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 lg:flex"
            >
              <Lock className="h-4 w-4" />
              {createOrderMutation.isPending
                ? isBn
                  ? "অর্ডার প্রসেস হচ্ছে..."
                  : "Placing Order..."
                : isBn
                  ? `অর্ডার কনফার্ম করুন · ${
                      settingsLoading || settingsError || !deliverySettings
                        ? ""
                        : formatBDT(total)
                    }`
                  : `Confirm Order · ${
                      settingsLoading || settingsError || !deliverySettings
                        ? ""
                        : formatBDT(total)
                    }`}
            </button>
          </form>

          {/* RIGHT: Sticky Order Summary (with Thumbnails & top-24 fix) */}
          <aside className="h-fit rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
            <h2 className="mb-4 text-base font-extrabold text-[#0F172A] sm:text-lg">
              {isBn ? "অর্ডার সামারি" : "Order Summary"}
            </h2>

            {!hasOrderItems ? (
              <p className="text-sm text-slate-500">
                {isBn ? "আপনার কার্ট খালি।" : "Your cart is empty."}
              </p>
            ) : (
              <div className="space-y-3">
                {activeComboBundles.map((bundle, index) => {
                  const bundleUnits = bundle.items.reduce(
                    (sum, entry) => sum + entry.quantity,
                    0
                  );
                  const bundleTotal = bundle.items.reduce(
                    (sum, entry) => sum + entry.product.price * entry.quantity,
                    0
                  );

                  return (
                    <div
                      key={bundle.bundleId}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0F172A]">
                          {isBn ? "কম্বো প্যাক" : "Combo Pack"}{" "}
                          {activeComboBundles.length > 1
                            ? `#${index + 1}`
                            : ""}{" "}
                          ({bundleUnits})
                        </span>
                        <span className="text-sm font-black text-[#0F172A]">
                          {formatBDT(bundleTotal)}
                        </span>
                      </div>

                      <div className="space-y-1.5 border-t border-slate-200 pt-2">
                        {bundle.items.map((entry) => (
                          <div
                            key={`${bundle.bundleId}-${entry.product._id}`}
                            className="flex items-start justify-between gap-2 text-xs text-slate-600"
                          >
                            <span className="line-clamp-1">
                              {entry.product.title} ×{entry.quantity}
                            </span>
                            <span className="shrink-0 font-semibold text-slate-800">
                              {formatBDT(entry.product.price * entry.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {activeCart.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center gap-3 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
                          —
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-bold text-[#0F172A] sm:text-sm">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {formatBDT(item.price)} × {item.quantity}
                      </p>
                    </div>

                    <span className="shrink-0 text-xs font-extrabold text-[#0F172A] sm:text-sm">
                      {formatBDT(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">
                  {isBn ? "সাবটোটাল" : "Subtotal"}
                </span>
                <span className="font-semibold text-[#0F172A]">
                  {formatBDT(subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">
                  {isBn ? "ডেলিভারি চার্জ" : "Delivery Charge"}
                </span>
                <span className="font-semibold text-[#0F172A]">
                  {settingsLoading
                    ? "..."
                    : settingsError || !deliverySettings
                      ? "—"
                      : isFreeDelivery
                        ? isBn
                          ? "ফ্রি"
                          : "Free"
                        : formatBDT(deliveryCharge)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <span className="text-sm font-extrabold text-[#0F172A] sm:text-base">
                  {isBn ? "সর্বমোট" : "Total"}
                </span>
                <span className="text-xl font-black text-[#0F172A] sm:text-2xl">
                  {settingsLoading || settingsError || !deliverySettings
                    ? "—"
                    : formatBDT(total)}
                </span>
              </div>
            </div>

            {/* Trust Footer */}
            <div className="mt-4 flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-[11px] font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                {isBn ? "১০০% নিরাপদ অর্ডার" : "100% Secure"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-sky-600" />
                {isBn ? "দ্রুত ডেলিভারি" : "Fast Delivery"}
              </span>
            </div>
          </aside>
        </div>
      </div>

      {/* Sticky Mobile Confirm Order Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              {isBn ? "সর্বমোট বিল" : "Total"}
            </p>
            <p className="text-lg font-black leading-tight text-[#0F172A]">
              {settingsLoading || settingsError || !deliverySettings
                ? "—"
                : formatBDT(total)}
            </p>
          </div>
          <button
            type="submit"
            form="checkout-form"
            disabled={isSubmitDisabled}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {createOrderMutation.isPending
              ? isBn
                ? "অর্ডার হচ্ছে..."
                : "Placing..."
              : isBn
                ? "অর্ডার কনফার্ম করুন"
                : "Confirm Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
