"use client";

import { useEffect, useState } from "react";
import {
  Ban,
  KeyRound,
  Loader2,
  Mail,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { useLanguage } from "@/providers/LanguageProvider";

interface BlockedItem {
  _id: string;
  phone: string;
  reason: string;
  createdAt: string;
}

export default function CheckoutFraudSettingsCard() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [showCheckoutEmail, setShowCheckoutEmail] = useState(false);
  const [bdCourierApiKey, setBdCourierApiKey] = useState("");
  const [hasApiKey, setHasApiKey] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const [blocklist, setBlocklist] = useState<BlockedItem[]>([]);
  const [newPhone, setNewPhone] = useState("");
  const [newReason, setNewReason] = useState("");
  const [addingBlock, setAddingBlock] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings/checkout")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) {
          setShowCheckoutEmail(Boolean(json.data.showCheckoutEmail));
          setHasApiKey(Boolean(json.data.hasBdCourierApiKey));
        }
      })
      .catch(() => {});

    fetch("/api/admin/fraud/blocklist")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          setBlocklist(json.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleEmail = async (next: boolean) => {
    setShowCheckoutEmail(next);
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings/checkout", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ showCheckoutEmail: next }),
      });
      if (!res.ok) throw new Error();
      toast.success(
        isBn
          ? next
            ? "চেকআউটে অপশনাল ইমেইল চালু হয়েছে"
            : "চেকআউটে ইমেইল বন্ধ করা হয়েছে"
          : next
            ? "Optional checkout email enabled"
            : "Optional checkout email disabled"
      );
    } catch {
      setShowCheckoutEmail(!next);
      toast.error(isBn ? "সেভ করা যায়নি" : "Failed to save");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveApiKey = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings/checkout", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bdCourierApiKey }),
      });
      if (!res.ok) throw new Error();
      setHasApiKey(Boolean(bdCourierApiKey.trim()));
      setBdCourierApiKey("");
      toast.success(
        isBn ? "BD Courier API Key সেভ হয়েছে" : "BD Courier API key saved"
      );
    } catch {
      toast.error(isBn ? "সেভ করা যায়নি" : "Failed to save API key");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddBlock = async () => {
    if (!newPhone.trim()) return;
    setAddingBlock(true);
    try {
      const res = await fetch("/api/admin/fraud/blocklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: newPhone.trim(),
          reason: newReason.trim() || "Fake / unreceived order",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      setBlocklist((prev) => [
        json.data,
        ...prev.filter((item) => item.phone !== json.data.phone),
      ]);
      setNewPhone("");
      setNewReason("");
      toast.success(isBn ? "নম্বর ব্লক করা হয়েছে" : "Phone number blocked");
    } catch {
      toast.error(isBn ? "ব্লক করা যায়নি" : "Failed to block phone");
    } finally {
      setAddingBlock(false);
    }
  };

  const handleUnblock = async (id: string) => {
    try {
      const res = await fetch(
        `/api/admin/fraud/blocklist?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error();
      setBlocklist((prev) => prev.filter((item) => item._id !== id));
      toast.success(isBn ? "নম্বর আনব্লক করা হয়েছে" : "Phone number unblocked");
    } catch {
      toast.error(isBn ? "আনব্লক করা যায়নি" : "Failed to unblock");
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-extrabold text-[#0F172A] sm:text-lg">
            {isBn
              ? "ফ্রড প্রোটেকশন ও চেকআউট সেটিংস"
              : "Fraud Protection & Checkout Settings"}
          </h2>
          <p className="text-xs text-slate-500">
            {isBn
              ? "ফেক অর্ডার ব্লক, কুরিয়ার ফ্রড-চেকার ও অপশনাল ইমেইল নিয়ন্ত্রণ করুন"
              : "Manage phone blocklist, courier fraud-check API, and optional checkout email"}
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {/* 1. Optional Checkout Email Toggle */}
        <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0F172A]" />
            <div>
              <p className="text-sm font-bold text-[#0F172A]">
                {isBn
                  ? "চেকআউটে অপশনাল ইমেইল ফিল্ড দেখান"
                  : "Show Optional Email Field on Checkout"}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {isBn
                  ? "চালু করলে কাস্টমার চাইলে অর্ডার আপডেটের জন্য ইমেইল দিতে পারবে (বাধ্যতামূলক নয়)।"
                  : "When enabled, customers can optionally enter an email for order updates."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={savingSettings}
            onClick={() => handleToggleEmail(!showCheckoutEmail)}
            aria-pressed={showCheckoutEmail}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
              showCheckoutEmail ? "bg-emerald-600" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                showCheckoutEmail ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {/* 2. Optional BD Courier Fraud API Key */}
        <div className="rounded-lg border border-slate-200 p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <KeyRound className="h-4 w-4 text-slate-600" />
              {isBn
                ? "BD Courier ফ্রড-চেকার API Key (অপশনাল)"
                : "BD Courier Fraud-Check API Key (Optional)"}
            </span>
            {hasApiKey && (
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                {isBn ? "কানেক্টেড" : "Connected"}
              </span>
            )}
          </div>
          <p className="mb-3 text-xs text-slate-500">
            {isBn
              ? "এটা না দিলেও আপনার নিজের স্টোরের অর্ডার হিস্ট্রি থেকে ফ্রড-চেক কাজ করবে। সব কুরিয়ারের (Steadfast+Pathao+RedX) ডেটা চাইলে bdcourier.com API Key দিন।"
              : "Without a key, fraud checks use your store history for free. Add a bdcourier.com API key for cross-courier history."}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="password"
              value={bdCourierApiKey}
              onChange={(e) => setBdCourierApiKey(e.target.value)}
              placeholder={
                hasApiKey
                  ? "•••••••••••••••• (leave blank to keep)"
                  : "Paste BD Courier API Key..."
              }
              className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
            <button
              type="button"
              onClick={handleSaveApiKey}
              disabled={savingSettings || !bdCourierApiKey.trim()}
              className="h-10 shrink-0 rounded-lg bg-[#0F172A] px-4 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {isBn ? "সেভ করুন" : "Save Key"}
            </button>
          </div>
        </div>

        {/* 3. Phone Number Blocklist */}
        <div className="rounded-lg border border-slate-200 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Ban className="h-4 w-4 text-rose-600" />
            <h3 className="text-sm font-bold text-[#0F172A]">
              {isBn
                ? `ব্লক করা মোবাইল নম্বর (${blocklist.length})`
                : `Blocked Phone Numbers (${blocklist.length})`}
            </h3>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="tel"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder={isBn ? "017XXXXXXXX" : "017XXXXXXXX"}
              className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
            <input
              type="text"
              value={newReason}
              onChange={(e) => setNewReason(e.target.value)}
              placeholder={
                isBn ? "কারণ (যেমন: পার্সেল নেয়নি)" : "Reason (optional)"
              }
              className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-[#0F172A]"
            />
            <button
              type="button"
              onClick={handleAddBlock}
              disabled={addingBlock || !newPhone.trim()}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-4 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
            >
              {addingBlock ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {isBn ? "ব্লক করুন" : "Block"}
            </button>
          </div>

          {blocklist.length > 0 && (
            <div className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-100 bg-slate-50/50">
              {blocklist.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-bold text-[#0F172A]">
                      {item.phone}
                    </p>
                    {item.reason && (
                      <p className="truncate text-slate-500">{item.reason}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUnblock(item._id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:border-rose-300 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                    {isBn ? "আনব্লক" : "Unblock"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
