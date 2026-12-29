"use client";

import { useState } from "react";
import { Ban, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { useLanguage } from "@/providers/LanguageProvider";

interface FraudReport {
  total: number;
  delivered: number;
  cancelled: number;
  successRate: number | null;
  riskLevel: "new" | "safe" | "medium" | "high";
  isBlocked: boolean;
}

interface OrderFraudControlsProps {
  phone?: string;
}

export default function OrderFraudControls({ phone }: OrderFraudControlsProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [checking, setChecking] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [report, setReport] = useState<FraudReport | null>(null);

  if (!phone) return null;

  const handleCheck = async (event: React.MouseEvent) => {
    event.stopPropagation();
    setChecking(true);
    try {
      const res = await fetch(
        `/api/admin/fraud/check?phone=${encodeURIComponent(phone)}`
      );
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error();
      setReport(json.data);
    } catch {
      toast.error(isBn ? "ফ্রড চেক করা যায়নি" : "Fraud check failed");
    } finally {
      setChecking(false);
    }
  };

  const handleBlock = async (event: React.MouseEvent) => {
    event.stopPropagation();
    setBlocking(true);
    try {
      const res = await fetch("/api/admin/fraud/blocklist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          reason: "Blocked from Admin Orders",
        }),
      });
      if (!res.ok) throw new Error();
      setReport((prev) =>
        prev
          ? { ...prev, isBlocked: true }
          : {
              total: 0,
              delivered: 0,
              cancelled: 0,
              successRate: null,
              riskLevel: "high",
              isBlocked: true,
            }
      );
      toast.success(isBn ? "নম্বর ব্লক করা হয়েছে" : "Phone blocked");
    } catch {
      toast.error(isBn ? "ব্লক করা যায়নি" : "Failed to block");
    } finally {
      setBlocking(false);
    }
  };

  const barColor =
    report?.riskLevel === "safe"
      ? "bg-emerald-500"
      : report?.riskLevel === "medium"
        ? "bg-amber-500"
        : report?.riskLevel === "high"
          ? "bg-rose-500"
          : "bg-sky-500";

  const pillColor =
    report?.riskLevel === "safe"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : report?.riskLevel === "medium"
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : report?.riskLevel === "high"
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-sky-200 bg-sky-50 text-sky-700";

  return (
    <div
      className="flex items-center gap-1.5"
      onClick={(e) => e.stopPropagation()}
    >
      {report ? (
        <div
          className={`min-w-[132px] rounded-md border px-2 py-1 text-[11px] ${pillColor}`}
          title={`Total: ${report.total}, Delivered: ${report.delivered}, Cancelled: ${report.cancelled}`}
        >
          <div className="flex items-center justify-between gap-2 font-bold">
            <span>
              {report.riskLevel === "new"
                ? isBn
                  ? "নতুন"
                  : "New"
                : `${report.successRate}%`}
            </span>
            <span className="text-[10px] font-semibold opacity-80">
              {report.delivered}✓ / {report.cancelled}✕
            </span>
          </div>
          {report.successRate !== null && (
            <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-black/10">
              <div
                className={`h-full rounded-full ${barColor}`}
                style={{ width: `${Math.max(5, report.successRate)}%` }}
              />
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={handleCheck}
          disabled={checking}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#0F172A] hover:bg-slate-50 hover:text-[#0F172A]"
        >
          {checking ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          )}
          {isBn ? "ফ্রড চেক" : "Check"}
        </button>
      )}

      {report?.isBlocked ? (
        <span
          title={isBn ? "ব্লকড নম্বর" : "Blocked"}
          className="inline-flex h-8 items-center gap-1 rounded-md bg-rose-600 px-2 text-[11px] font-bold text-white"
        >
          <Ban className="h-3 w-3" />
          {isBn ? "ব্লকড" : "Blocked"}
        </span>
      ) : (
        <button
          type="button"
          onClick={handleBlock}
          disabled={blocking}
          title={isBn ? "নম্বর ব্লক করুন" : "Block phone"}
          aria-label={isBn ? "নম্বর ব্লক করুন" : "Block phone"}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-600 hover:text-white"
        >
          {blocking ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Ban className="h-3.5 w-3.5" />
          )}
        </button>
      )}
    </div>
  );
}
