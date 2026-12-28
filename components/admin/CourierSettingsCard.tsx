"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save, Truck } from "lucide-react";
import { toast } from "sonner";

import { useLanguage } from "@/providers/LanguageProvider";

export default function CourierSettingsCard() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [steadfastConfigured, setSteadfastConfigured] = useState(false);
  const [pathaoConfigured, setPathaoConfigured] = useState(false);
  const [redxConfigured, setRedxConfigured] = useState(false);

  const [steadfastApiKey, setSteadfastApiKey] = useState("");
  const [steadfastSecretKey, setSteadfastSecretKey] = useState("");
  const [pathaoAccessToken, setPathaoAccessToken] = useState("");
  const [pathaoStoreId, setPathaoStoreId] = useState("");
  const [redxApiToken, setRedxApiToken] = useState("");
  const [customCourierName, setCustomCourierName] = useState("");
  const [customTrackingUrl, setCustomTrackingUrl] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings/courier", { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json?.data) {
          setSteadfastConfigured(Boolean(json.data.steadfastConfigured));
          setPathaoConfigured(Boolean(json.data.pathaoConfigured));
          setRedxConfigured(Boolean(json.data.redxConfigured));
          setPathaoStoreId(json.data.pathaoStoreId || "");
          setCustomCourierName(json.data.customCourierName || "");
          setCustomTrackingUrl(json.data.customTrackingUrl || "");
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings/courier", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          steadfastApiKey,
          steadfastSecretKey,
          pathaoAccessToken,
          pathaoStoreId,
          redxApiToken,
          customCourierName,
          customTrackingUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to save courier settings");
      }

      if (steadfastApiKey && steadfastSecretKey) setSteadfastConfigured(true);
      if (pathaoAccessToken && pathaoStoreId) setPathaoConfigured(true);
      if (redxApiToken) setRedxConfigured(true);
      setSteadfastApiKey("");
      setSteadfastSecretKey("");
      setPathaoAccessToken("");
      setRedxApiToken("");

      toast.success(
        isBn
          ? "কুরিয়ার সেটিংস সেভ হয়েছে!"
          : "Courier integration settings saved!"
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save courier settings"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-lg border border-slate-200 bg-white p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-500 text-white">
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-950">
              {isBn
                ? "কুরিয়ার ইন্টিগ্রেশন (Steadfast ও Pathao)"
                : "Courier Integration (Steadfast & Pathao)"}
            </h2>
            <p className="text-xs text-slate-500">
              {isBn
                ? "কোনো কোড ছাড়াই এখানে API Key বসিয়ে ১ ক্লিকে পার্সেল বুকিং ও ট্র্যাকিং চালু করুন।"
                : "Connect your Steadfast or Pathao merchant API keys for 1-click parcel dispatch & tracking."}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Steadfast */}
        <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-slate-900">Steadfast Courier</p>
            <span
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold ${
                steadfastConfigured
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {steadfastConfigured && <CheckCircle2 className="h-3 w-3" />}
              {steadfastConfigured
                ? isBn
                  ? "কানেক্টেড"
                  : "Connected"
                : isBn
                  ? "কানেক্ট হয়নি"
                  : "Not Connected"}
            </span>
          </div>

          <input
            type="password"
            placeholder={
              steadfastConfigured
                ? "•••••••• (Saved — enter to replace)"
                : "Steadfast Api-Key"
            }
            value={steadfastApiKey}
            onChange={(e) => setSteadfastApiKey(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="password"
            placeholder={
              steadfastConfigured
                ? "•••••••• (Saved — enter to replace)"
                : "Steadfast Secret-Key"
            }
            value={steadfastSecretKey}
            onChange={(e) => setSteadfastSecretKey(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        {/* Pathao */}
        <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-slate-900">Pathao Courier</p>
            <span
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold ${
                pathaoConfigured
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {pathaoConfigured && <CheckCircle2 className="h-3 w-3" />}
              {pathaoConfigured
                ? isBn
                  ? "কানেক্টেড"
                  : "Connected"
                : isBn
                  ? "কানেক্ট হয়নি"
                  : "Not Connected"}
            </span>
          </div>

          <input
            type="password"
            placeholder={
              pathaoConfigured
                ? "•••••••• (Saved — enter to replace)"
                : "Pathao Access Token"
            }
            value={pathaoAccessToken}
            onChange={(e) => setPathaoAccessToken(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            placeholder="Pathao Store ID (e.g. 12345)"
            value={pathaoStoreId}
            onChange={(e) => setPathaoStoreId(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        {/* RedX */}
        <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-slate-900">RedX Courier</p>
            <span
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold ${
                redxConfigured
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {redxConfigured && <CheckCircle2 className="h-3 w-3" />}
              {redxConfigured
                ? isBn
                  ? "কানেক্টেড"
                  : "Connected"
                : isBn
                  ? "কানেক্ট হয়নি"
                  : "Not Connected"}
            </span>
          </div>

          <input
            type="password"
            placeholder={
              redxConfigured
                ? "•••••••• (Saved — enter to replace)"
                : "RedX API Access Token"
            }
            value={redxApiToken}
            onChange={(e) => setRedxApiToken(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        {/* Custom Courier (Sundarban, Paperfly, eCourier, etc.) */}
        <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50/60 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-slate-900">
              {isBn ? "অন্যান্য / কাস্টম কুরিয়ার" : "Custom / Other Courier"}
            </p>
            <span className="rounded bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
              {isBn ? "যেকোনো কুরিয়ার" : "Any Courier"}
            </span>
          </div>

          <input
            type="text"
            placeholder={
              isBn
                ? "কুরিয়ারের নাম (যেমন: Sundarban, Paperfly, eCourier)"
                : "Courier Name (e.g. Sundarban, Paperfly, eCourier)"
            }
            value={customCourierName}
            onChange={(e) => setCustomCourierName(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="url"
            placeholder={
              isBn
                ? "ট্র্যাকিং লিংক (ঐচ্ছিক, যেমন: https://track.example.com/)"
                : "Tracking URL prefix (optional)"
            }
            value={customTrackingUrl}
            onChange={(e) => setCustomTrackingUrl(e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-amber-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-amber-700 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving
            ? isBn
              ? "সেভ হচ্ছে..."
              : "Saving..."
            : isBn
              ? "কুরিয়ার সেটিংস সেভ করুন"
              : "Save Courier Settings"}
        </button>
      </div>
    </form>
  );
}
