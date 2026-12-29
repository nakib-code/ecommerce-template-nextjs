"use client";

import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Globe,
  ImageIcon,
  Loader2,
  Save,
  Settings,
  Trash2,
  Truck,
  Upload,
} from "lucide-react";

import {
  DEFAULT_DELIVERY_SETTINGS,
  normalizeDeliverySettings,
  type DeliverySettingsData,
} from "@/lib/delivery";
import { useLanguage } from "@/providers/LanguageProvider";
import CourierSettingsCard from "@/components/admin/CourierSettingsCard";
import CheckoutFraudSettingsCard from "@/components/admin/CheckoutFraudSettingsCard";
import AboutPageSettingsCard from "@/components/admin/AboutPageSettingsCard";

interface WebsiteSettings {
  siteName: string;
  logoUrl: string;
  faviconUrl: string;
}

const MAX_LOGO_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_FAVICON_SIZE = 1 * 1024 * 1024; // 1MB

const initialWebsiteSettings: WebsiteSettings = {
  siteName: "NAKIVO",
  logoUrl: "",
  faviconUrl: "",
};

const initialDeliverySettings: DeliverySettingsData = {
  ...DEFAULT_DELIVERY_SETTINGS,
};

export default function AdminSettingsPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  // Website Settings state
  const [website, setWebsite] = useState<WebsiteSettings>(
    initialWebsiteSettings
  );
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");
  const [removeLogo, setRemoveLogo] = useState(false);

  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [faviconPreview, setFaviconPreview] = useState<string>("");
  const [removeFavicon, setRemoveFavicon] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  const [savingWebsite, setSavingWebsite] = useState(false);

  // Delivery Settings state
  const [delivery, setDelivery] = useState<DeliverySettingsData>(
    initialDeliverySettings
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [savingDelivery, setSavingDelivery] = useState(false);

  // Clean up object URLs on unmount or replacement
  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  useEffect(() => {
    return () => {
      if (faviconPreview) URL.revokeObjectURL(faviconPreview);
    };
  }, [faviconPreview]);

  // Load both Website & Delivery settings
  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        setLoading(true);
        setLoadError(null);

        const [websiteRes, deliveryRes] = await Promise.all([
          fetch("/api/admin/settings/website", { cache: "no-store" }),
          fetch("/api/admin/settings/delivery", { cache: "no-store" }),
        ]);

        const [websiteJson, deliveryJson] = await Promise.all([
          websiteRes.json().catch(() => null),
          deliveryRes.json().catch(() => null),
        ]);

        if (!websiteRes.ok) {
          throw new Error(
            websiteJson?.message || "Failed to load website settings"
          );
        }

        if (!deliveryRes.ok) {
          throw new Error(
            deliveryJson?.message || "Failed to load delivery settings"
          );
        }

        if (active && websiteJson?.data) {
          setWebsite({
            siteName: websiteJson.data.siteName || "NAKIVO",
            logoUrl: websiteJson.data.logoUrl || "",
            faviconUrl: websiteJson.data.faviconUrl || "",
          });
        }

        if (active && deliveryJson?.data) {
          setDelivery(normalizeDeliverySettings(deliveryJson.data));
        }
      } catch (error) {
        if (active) {
          const message =
            error instanceof Error
              ? error.message
              : "Failed to load settings";
          setLoadError(message);
          toast.error(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadSettings();

    return () => {
      active = false;
    };
  }, [reloadTick]);

  function updateDeliveryField<K extends keyof DeliverySettingsData>(
    field: K,
    value: DeliverySettingsData[K]
  ) {
    setDelivery((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleLogoSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
      toast.error("Please upload a JPEG, PNG, WebP, GIF, or AVIF image.");
      return;
    }

    if (file.size > MAX_LOGO_SIZE) {
      toast.error("Logo image must not exceed 2MB.");
      return;
    }

    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setRemoveLogo(false);
  }

  function handleFaviconSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowed = [
      "image/png",
      "image/x-icon",
      "image/vnd.microsoft.icon",
      "image/webp",
      "image/jpeg",
    ];

    if (!allowed.includes(file.type)) {
      toast.error("Please upload a PNG, ICO, WebP, or JPEG favicon.");
      return;
    }

    if (file.size > MAX_FAVICON_SIZE) {
      toast.error("Favicon image must not exceed 1MB.");
      return;
    }

    setFaviconFile(file);
    setFaviconPreview(URL.createObjectURL(file));
    setRemoveFavicon(false);
  }

  function handleRemoveLogo() {
    setLogoFile(null);
    setLogoPreview("");
    setRemoveLogo(true);
    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }
  }

  function handleRemoveFavicon() {
    setFaviconFile(null);
    setFaviconPreview("");
    setRemoveFavicon(true);
    if (faviconInputRef.current) {
      faviconInputRef.current.value = "";
    }
  }

  async function handleWebsiteSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = website.siteName.trim();
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      toast.error("Website name must be between 2 and 80 characters.");
      return;
    }

    setSavingWebsite(true);

    try {
      const formData = new FormData();
      formData.append("siteName", trimmedName);

      if (logoFile) {
        formData.append("logo", logoFile);
      } else if (removeLogo) {
        formData.append("removeLogo", "true");
      }

      if (faviconFile) {
        formData.append("favicon", faviconFile);
      } else if (removeFavicon) {
        formData.append("removeFavicon", "true");
      }

      const response = await fetch("/api/admin/settings/website", {
        method: "PUT",
        body: formData,
      });

      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: WebsiteSettings;
      } | null;

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to save website settings");
      }

      if (result.data) {
        setWebsite({
          siteName: result.data.siteName,
          logoUrl: result.data.logoUrl,
          faviconUrl: result.data.faviconUrl,
        });
      }

      setLogoFile(null);
      setLogoPreview("");
      setRemoveLogo(false);
      setFaviconFile(null);
      setFaviconPreview("");
      setRemoveFavicon(false);

      if (logoInputRef.current) logoInputRef.current.value = "";
      if (faviconInputRef.current) faviconInputRef.current.value = "";

      toast.success("Website settings saved successfully");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setSavingWebsite(false);
    }
  }

  async function handleDeliverySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const numericFields = [
      { label: "Default delivery charge", value: delivery.defaultDeliveryCharge },
      { label: "Inside Dhaka charge", value: delivery.insideDhakaCharge },
      { label: "Outside Dhaka charge", value: delivery.outsideDhakaCharge },
      { label: "Free delivery threshold", value: delivery.freeDeliveryThreshold },
      { label: "Minimum order amount", value: delivery.minimumOrderAmount },
    ];

    for (const field of numericFields) {
      if (!Number.isFinite(field.value) || field.value < 0) {
        toast.error(`${field.label} must be a valid non-negative number.`);
        return;
      }
    }

    if (!delivery.estimatedDeliveryTime.trim()) {
      toast.error("Estimated delivery time is required.");
      return;
    }

    setSavingDelivery(true);

    try {
      const response = await fetch("/api/admin/settings/delivery", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...delivery,
          estimatedDeliveryTime: delivery.estimatedDeliveryTime.trim(),
        }),
      });

      const result = (await response.json().catch(() => null)) as {
        message?: string;
        data?: DeliverySettingsData;
      } | null;

      if (!response.ok) {
        throw new Error(result?.message || "Failed to save settings");
      }

      if (result?.data) {
        setDelivery(normalizeDeliverySettings(result.data));
      }

      toast.success("Delivery settings saved successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setSavingDelivery(false);
    }
  }

  if (loading) {
    return <DeliveryTruckLoader compact />;
  }

  if (loadError) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-xl border border-red-200 bg-red-50 p-6">
        <h1 className="text-lg font-semibold text-red-900">
          Unable to load store settings
        </h1>
        <p className="mt-1 text-sm text-red-700">
          {loadError}. Editing is disabled until settings load successfully so
          live configuration is not overwritten with default values.
        </p>
        <button
          type="button"
          onClick={() => setReloadTick((tick) => tick + 1)}
          className="mt-4 inline-flex items-center rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-800"
        >
          Retry
        </button>
      </div>
    );
  }

  const displayedLogo = logoPreview || (removeLogo ? "" : website.logoUrl);
  const displayedFavicon =
    faviconPreview || (removeFavicon ? "" : website.faviconUrl);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      {/* Dark Navy Top Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0F172A] p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-600 text-white">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isBn ? "স্টোর ও ডেলিভারি সেটিংস" : "Store & Delivery Settings"}
            </h1>
            <p className="text-xs text-slate-300 sm:text-sm">
              {isBn
                ? "স্টোরের নাম, লোগো, ফ্যাভিকন এবং ডেলিভারি চার্জ এক স্ক্রিন থেকেই কনফিগার করুন।"
                : "Configure your store identity, branding, and delivery fees in one place."}
            </p>
          </div>
        </div>
      </div>

      {/* Compact 2-Column Grid (Fits on One Screen!) */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* LEFT: Website & Branding */}
        <form
          onSubmit={handleWebsiteSubmit}
          className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-600 text-white">
                <Globe className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-950">
                  {isBn ? "ওয়েবসাইট ও ব্র্যান্ডিং" : "Website & Branding"}
                </h2>
                <p className="text-xs text-slate-500">
                  {isBn
                    ? "স্টোরের নাম, লোগো ও ব্রাউজার আইকন"
                    : "Store name, logo, and browser favicon"}
                </p>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                {isBn ? "স্টোরের নাম *" : "Website / Store Name *"}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={website.siteName}
                onChange={(e) =>
                  setWebsite((prev) => ({ ...prev, siteName: e.target.value }))
                }
                placeholder="NAKIVO"
                disabled={savingWebsite}
                className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-60"
              />
            </div>

            {/* Compact Logo & Favicon Row */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-slate-200 bg-slate-50/50 p-3">
                <p className="text-xs font-bold text-slate-800">
                  {isBn ? "ওয়েবসাইট লোগো" : "Website Logo"}
                </p>
                <p className="text-[11px] text-slate-500">PNG, WEBP • Max 2MB</p>

                <div className="mt-2.5 flex items-center gap-2.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-white">
                    {displayedLogo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={displayedLogo}
                        alt="Logo"
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <ImageIcon className="h-4 w-4 text-slate-400" />
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3 w-3" />
                      {isBn ? "আপলোড" : "Upload"}
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                        onChange={handleLogoSelect}
                        disabled={savingWebsite}
                        className="sr-only"
                      />
                    </label>
                    {displayedLogo && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        disabled={savingWebsite}
                        className="inline-flex items-center rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-md border border-slate-200 bg-slate-50/50 p-3">
                <p className="text-xs font-bold text-slate-800">
                  {isBn ? "ফ্যাভিকন (Favicon)" : "Favicon"}
                </p>
                <p className="text-[11px] text-slate-500">PNG, ICO • Max 1MB</p>

                <div className="mt-2.5 flex items-center gap-2.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-white">
                    {displayedFavicon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={displayedFavicon}
                        alt="Favicon"
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <Globe className="h-4 w-4 text-slate-400" />
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3 w-3" />
                      {isBn ? "আপলোড" : "Upload"}
                      <input
                        ref={faviconInputRef}
                        type="file"
                        accept="image/png,image/x-icon,image/vnd.microsoft.icon,image/webp,image/jpeg"
                        onChange={handleFaviconSelect}
                        disabled={savingWebsite}
                        className="sr-only"
                      />
                    </label>
                    {displayedFavicon && (
                      <button
                        type="button"
                        onClick={handleRemoveFavicon}
                        disabled={savingWebsite}
                        className="inline-flex items-center rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingWebsite}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-indigo-600 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {savingWebsite ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {savingWebsite
              ? isBn
                ? "সেভ হচ্ছে..."
                : "Saving..."
              : isBn
                ? "ওয়েবসাইট সেটিংস সেভ করুন"
                : "Save Website Settings"}
          </button>
        </form>

        {/* RIGHT: Delivery & Order Rules */}
        <form
          onSubmit={handleDeliverySubmit}
          className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-600 text-white">
                <Truck className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-950">
                  {isBn ? "ডেলিভারি চার্জ ও নিয়ম" : "Delivery & Order Rules"}
                </h2>
                <p className="text-xs text-slate-500">
                  {isBn
                    ? "ঢাকার ভেতরে/বাইরে চার্জ, ফ্রি ডেলিভারি ও ডেলিভারি সময়"
                    : "Inside/Outside Dhaka fees, free delivery & ETA"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={delivery.deliveryChargeEnabled}
                  onChange={(e) =>
                    updateDeliveryField("deliveryChargeEnabled", e.target.checked)
                  }
                  className="h-4 w-4 rounded accent-indigo-600"
                />
                {isBn ? "ডেলিভারি চার্জ চালু রাখুন" : "Enable delivery charges"}
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  disabled={!delivery.deliveryChargeEnabled}
                  checked={delivery.freeDeliveryEnabled}
                  onChange={(e) =>
                    updateDeliveryField("freeDeliveryEnabled", e.target.checked)
                  }
                  className="h-4 w-4 rounded accent-emerald-600 disabled:opacity-50"
                />
                {isBn ? "ফ্রি ডেলিভারি লিমিট চালু" : "Enable free delivery threshold"}
              </label>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isBn ? "ডিফল্ট (৳)" : "Default (৳)"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  disabled={!delivery.deliveryChargeEnabled}
                  value={delivery.defaultDeliveryCharge}
                  onChange={(e) =>
                    updateDeliveryField(
                      "defaultDeliveryCharge",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-50"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isBn ? "ঢাকার ভেতরে (৳)" : "Inside Dhaka (৳)"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  disabled={!delivery.deliveryChargeEnabled}
                  value={delivery.insideDhakaCharge}
                  onChange={(e) =>
                    updateDeliveryField(
                      "insideDhakaCharge",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-50"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isBn ? "ঢাকার বাইরে (৳)" : "Outside Dhaka (৳)"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  disabled={!delivery.deliveryChargeEnabled}
                  value={delivery.outsideDhakaCharge}
                  onChange={(e) =>
                    updateDeliveryField(
                      "outsideDhakaCharge",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isBn ? "ফ্রি ডেলিভারি (৳)" : "Free Delivery Above (৳)"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  disabled={
                    !delivery.deliveryChargeEnabled ||
                    !delivery.freeDeliveryEnabled
                  }
                  value={delivery.freeDeliveryThreshold}
                  onChange={(e) =>
                    updateDeliveryField(
                      "freeDeliveryThreshold",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white disabled:opacity-50"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {isBn ? "সর্বনিম্ন অর্ডার (৳)" : "Min Order Amount (৳)"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={delivery.minimumOrderAmount}
                  onChange={(e) =>
                    updateDeliveryField(
                      "minimumOrderAmount",
                      Number(e.target.value)
                    )
                  }
                  className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                {isBn ? "সম্ভাব্য ডেলিভারি সময়" : "Estimated Delivery Time"}
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={delivery.estimatedDeliveryTime}
                onChange={(e) =>
                  updateDeliveryField("estimatedDeliveryTime", e.target.value)
                }
                placeholder="2–5 business days"
                className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingDelivery}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {savingDelivery ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {savingDelivery
              ? isBn
                ? "সেভ হচ্ছে..."
                : "Saving..."
              : isBn
                ? "ডেলিভারি সেটিংস সেভ করুন"
                : "Save Delivery Settings"}
          </button>
        </form>
      </div>

      {/* Zero-Code Courier Integration (Steadfast & Pathao) */}
      <CourierSettingsCard />

      {/* Fraud Protection, Phone Blocklist & Optional Checkout Email */}
      <CheckoutFraudSettingsCard />

      {/* About Us Page CMS Editor */}
      <AboutPageSettingsCard />
    </div>
  );
}
