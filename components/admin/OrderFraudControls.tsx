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

  const badgeText =
    report?.riskLevel === "safe"
      ? "text-emerald-700"
      : report?.riskLevel === "medium"
        ? "text-amber-700"
        : report?.riskLevel === "high"
          ? "text-rose-700"
          : "text-sky-700";

  return (
    <div
      className="mt-1.5 space-y-1.5"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Visual Fraud Progress Card after Check */}
      {report && (
        <div className="w-48 rounded-md border border-slate-200 bg-slate-50/80 p-2 text-[10px]">
          <div className="flex items-center justify-between font-bold">
            <span className={badgeText}>
              {report.riskLevel === "new"
                ? isBn
                  ? "নতুন কাস্টমার"
                  : "New Customer"
                : isBn
                  ? `${report.successRate}% সফল`
                  : `${report.successRate}% Success`}
            </span>
            <span className="text-slate-500">
              {isBn ? `মোট ${report.total}` : `Total ${report.total}`}
            </span>
          </div>

          {report.successRate !== null && (
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className={`h-full rounded-full transition-all ${barColor}`}
                style={{ width: `${Math.max(4, report.successRate)}%` }}
              />
            </div>
          )}

          <div className="mt-1 flex items-center justify-between text-[10px] text-slate-600">
            <span>
              {isBn ? "ডেলিভার্ড:" : "Del:"}{" "}
              <strong className="text-emerald-700">{report.delivered}</strong>
            </span>
            <span>
              {isBn ? "রিটার্ন:" : "Ret:"}{" "}
              <strong className="text-rose-600">{report.cancelled}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        {!report && (
          <button
            type="button"
            onClick={handleCheck}
            disabled={checking}
            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 transition hover:border-[#0F172A] hover:text-[#0F172A]"
          >
            {checking ? (
              <Loader2 className="h-2.5 w-2.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-2.5 w-2.5 text-emerald-600" />
            )}
            {isBn ? "ফ্রড চেক" : "Fraud Check"}
          </button>
        )}

        {report?.isBlocked ? (
          <span className="inline-flex items-center gap-1 rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
            <Ban className="h-2.5 w-2.5" />
            {isBn ? "ব্লকড" : "Blocked"}
          </span>
        ) : (
          <button
            type="button"
            onClick={handleBlock}
            disabled={blocking}
            className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 transition hover:bg-rose-600 hover:text-white"
          >
            {blocking ? (
              <Loader2 className="h-2.5 w-2.5 animate-spin" />
            ) : (
              <Ban className="h-2.5 w-2.5" />
            )}
            {isBn ? "ব্লক" : "Block"}
          </button>
        )}
      </div>
    </div>
  );
}
