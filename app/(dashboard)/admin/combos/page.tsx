"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Gift,
  Layers,
  Percent,
  Plus,
  Save,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

import DeliveryTruckLoader from "@/components/ui/DeliveryTruckLoader";
import { formatBDT } from "@/lib/currency";
import { useLanguage } from "@/providers/LanguageProvider";

interface AdminProductOption {
  _id: string;
  title: string;
  price: number;
  stock: number;
  image: string;
}

interface AdminComboPackage {
  _id: string;
  title: string;
  subtitle: string;
  badge: string;
  image: string;
  items: Array<{
    productId: string;
    quantity: number;
    title: string;
    price: number;
    stock: number;
    image: string;
  }>;
  regularPrice: number;
  comboPrice: number;
  freeDelivery: boolean;
  isActive: boolean;
}

interface ComboRulesState {
  comboMinItems: number;
  comboDiscountType: "none" | "percentage" | "fixed";
  comboDiscountValue: number;
  comboFreeDelivery: boolean;
}

export default function AdminCombosPage() {
  const { language } = useLanguage();
  const isBn = language === "bn";

  const [loading, setLoading] = useState(true);
  const [packages, setPackages] = useState<AdminComboPackage[]>([]);
  const [products, setProducts] = useState<AdminProductOption[]>([]);

  const [rules, setRules] = useState<ComboRulesState>({
    comboMinItems: 3,
    comboDiscountType: "none",
    comboDiscountValue: 0,
    comboFreeDelivery: false,
  });
  const [savingRules, setSavingRules] = useState(false);

  // Create form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [badge, setBadge] = useState("কম্বো অফার");
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [comboPrice, setComboPrice] = useState("");
  const [freeDelivery, setFreeDelivery] = useState(false);
  const [creating, setCreating] = useState(false);

  const loadData = async () => {
    try {
      const res = await fetch("/api/admin/combos", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setPackages(data.packages || []);
      setProducts(data.products || []);
      if (data.rules) setRules(data.rules);
    } catch {
      toast.error(isBn ? "কম্বো ডেটা লোড করা যায়নি" : "Failed to load combo data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const regularTotal = useMemo(() => {
    return Object.entries(selectedItems).reduce((sum, [pid, qty]) => {
      const p = products.find((item) => item._id === pid);
      return sum + (p ? p.price * qty : 0);
    }, 0);
  }, [selectedItems, products]);

  const numericComboPrice = Number(comboPrice) || 0;
  const previewSavings = Math.max(0, regularTotal - numericComboPrice);

  const toggleProduct = (pid: string) => {
    setSelectedItems((prev) => {
      if (prev[pid]) {
        const next = { ...prev };
        delete next[pid];
        return next;
      }
      return { ...prev, [pid]: 1 };
    });
  };

  const updateItemQty = (pid: string, qty: number) => {
    if (qty <= 0) {
      setSelectedItems((prev) => {
        const next = { ...prev };
        delete next[pid];
        return next;
      });
      return;
    }
    setSelectedItems((prev) => ({ ...prev, [pid]: Math.min(20, qty) }));
  };

  const handleSaveRules = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRules(true);
    try {
      const res = await fetch("/api/admin/settings/combo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rules),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(
        isBn ? "কম্বো ডিসকাউন্ট রুলস সেভ হয়েছে" : "Combo discount rules saved"
      );
    } catch {
      toast.error(isBn ? "সেভ করা যায়নি" : "Failed to save rules");
    } finally {
      setSavingRules(false);
    }
  };

  const handleCreateCombo = async (e: React.FormEvent) => {
    e.preventDefault();
    const items = Object.entries(selectedItems).map(([productId, quantity]) => ({
      productId,
      quantity,
    }));

    if (!title.trim()) {
      toast.error(isBn ? "কম্বো প্যাকেজের নাম দিন" : "Enter a combo title");
      return;
    }
    if (items.length === 0) {
      toast.error(isBn ? "কমপক্ষে ১টি প্রোডাক্ট সিলেক্ট করুন" : "Select at least 1 product");
      return;
    }
    if (!comboPrice || Number(comboPrice) <= 0) {
      toast.error(isBn ? "সঠিক কম্বো দাম দিন" : "Enter a valid combo price");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/admin/combos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          subtitle: subtitle.trim(),
          badge: badge.trim() || "কম্বো অফার",
          items,
          regularPrice: regularTotal,
          comboPrice: Number(comboPrice),
          freeDelivery,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");

      toast.success(
        isBn ? "রেডি কম্বো প্যাকেজ তৈরি হয়েছে!" : "Combo package created!"
      );
      setTitle("");
      setSubtitle("");
      setBadge("কম্বো অফার");
      setSelectedItems({});
      setComboPrice("");
      setFreeDelivery(false);
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : isBn ? "তৈরি করা যায়নি" : "Failed"
      );
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (pkg: AdminComboPackage) => {
    try {
      const res = await fetch(`/api/admin/combos/${pkg._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !pkg.isActive }),
      });
      if (!res.ok) throw new Error("Failed");
      setPackages((prev) =>
        prev.map((p) => (p._id === pkg._id ? { ...p, isActive: !p.isActive } : p))
      );
      toast.success(
        !pkg.isActive
          ? isBn
            ? "কম্বো চালু করা হয়েছে"
            : "Combo activated"
          : isBn
            ? "কম্বো বন্ধ করা হয়েছে"
            : "Combo paused"
      );
    } catch {
      toast.error(isBn ? "আপডেট করা যায়নি" : "Failed to update");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(isBn ? "এই কম্বো প্যাকেজটি ডিলিট করবেন?" : "Delete this combo package?")) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/combos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      setPackages((prev) => prev.filter((p) => p._id !== id));
      toast.success(isBn ? "কম্বো ডিলিট হয়েছে" : "Combo deleted");
    } catch {
      toast.error(isBn ? "ডিলিট করা যায়নি" : "Failed to delete");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <DeliveryTruckLoader
          label={isBn ? "কম্বো ও বান্ডেল লোড হচ্ছে..." : "Loading combos & bundles..."}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="rounded-xl bg-[#0F172A] px-6 py-5 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F59E0B] text-[#0F172A]">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                {isBn ? "কম্বো ও বান্ডেল ম্যানেজমেন্ট" : "Combo & Bundle Manager"}
              </h1>
              <p className="text-xs text-slate-300">
                {isBn
                  ? "রেডি কম্বো প্যাকেজ তৈরি করুন এবং Mix & Match ডিসকাউন্ট রুলস সেট করুন।"
                  : "Create ready-made combo packages and configure Mix & Match discount rules."}
              </p>
            </div>
          </div>
          <div className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold">
            {isBn
              ? `মোট রেডি কম্বো: ${packages.length}টি`
              : `Total Combos: ${packages.length}`}
          </div>
        </div>
      </div>

      {/* Section 1: Dynamic Mix & Match Discount Rules */}
      <form
        onSubmit={handleSaveRules}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Percent className="h-4 w-4 text-[#F59E0B]" />
          <h2 className="text-sm font-bold text-[#0F172A]">
            {isBn
              ? "Mix & Match কম্বো ডিসকাউন্ট রুলস (/combo পেজ)"
              : "Mix & Match Combo Discount Rules (/combo page)"}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {isBn ? "ন্যূনতম প্রোডাক্ট সংখ্যা" : "Minimum Items"}
            </label>
            <input
              type="number"
              min={2}
              max={20}
              value={rules.comboMinItems}
              onChange={(e) =>
                setRules((prev) => ({
                  ...prev,
                  comboMinItems: Math.max(2, Number(e.target.value) || 2),
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium focus:border-[#0F172A] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {isBn ? "ডিসকাউন্ট টাইপ" : "Discount Type"}
            </label>
            <select
              value={rules.comboDiscountType}
              onChange={(e) =>
                setRules((prev) => ({
                  ...prev,
                  comboDiscountType: e.target.value as ComboRulesState["comboDiscountType"],
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium focus:border-[#0F172A] focus:outline-none"
            >
              <option value="none">
                {isBn ? "কোনো অতিরিক্ত ছাড় নেই" : "No Extra Discount"}
              </option>
              <option value="percentage">
                {isBn ? "শতাংশ (%) ছাড়" : "Percentage (%) Off"}
              </option>
              <option value="fixed">
                {isBn ? "ফিক্সড টাকা (৳) ছাড়" : "Fixed Amount (৳) Off"}
              </option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {rules.comboDiscountType === "percentage"
                ? isBn
                  ? "ছাড়ের হার (%)"
                  : "Discount (%)"
                : isBn
                  ? "ছাড়ের পরিমাণ (৳)"
                  : "Discount Amount (৳)"}
            </label>
            <input
              type="number"
              min={0}
              max={rules.comboDiscountType === "percentage" ? 90 : 100000}
              disabled={rules.comboDiscountType === "none"}
              value={rules.comboDiscountValue}
              onChange={(e) =>
                setRules((prev) => ({
                  ...prev,
                  comboDiscountValue: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium disabled:bg-slate-50 disabled:text-slate-400 focus:border-[#0F172A] focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-between">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {isBn ? "ফ্রি ডেলিভারি সুবিধা" : "Free Delivery Perk"}
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={rules.comboFreeDelivery}
                onChange={(e) =>
                  setRules((prev) => ({
                    ...prev,
                    comboFreeDelivery: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-[#0F172A]"
              />
              <Truck className="h-4 w-4 text-emerald-600" />
              <span>{isBn ? "কম্বোতে ফ্রি ডেলিভারি" : "Free Delivery on Combo"}</span>
            </label>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={savingRules}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {savingRules
              ? isBn
                ? "সেভ হচ্ছে..."
                : "Saving..."
              : isBn
                ? "রুলস সেভ করুন"
                : "Save Rules"}
          </button>
        </div>
      </form>

      {/* Section 2: Create Ready-Made Combo Package */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreateCombo}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5"
        >
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Plus className="h-4 w-4 text-[#F59E0B]" />
            <h2 className="text-sm font-bold text-[#0F172A]">
              {isBn ? "নতুন রেডি কম্বো প্যাকেজ তৈরি করুন" : "Create Ready-Made Combo"}
            </h2>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {isBn ? "কম্বো প্যাকেজের নাম *" : "Combo Title *"}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isBn ? "যেমন: ঈদ স্পেশাল পাঞ্জাবি + আতর কম্বো" : "e.g., Eid Special Combo"
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {isBn ? "সাবটাইটেল (অপশনাল)" : "Subtitle (Optional)"}
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder={isBn ? "সীমিত সময়ের অফার" : "Limited time offer"}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {isBn ? "ব্যাজ লেখা" : "Badge Label"}
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="কম্বো অফার"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0F172A] focus:outline-none"
                />
              </div>
            </div>

            {/* Product Picker */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {isBn
                  ? "প্যাকেজের প্রোডাক্ট সিলেক্ট করুন *"
                  : "Select Products in Bundle *"}
              </label>
              <div className="max-h-52 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 p-2">
                {products.map((p) => {
                  const qty = selectedItems[p._id] || 0;
                  const isSelected = qty > 0;
                  return (
                    <div
                      key={p._id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                        isSelected
                          ? "border-[#0F172A] bg-slate-50"
                          : "border-transparent hover:bg-slate-50"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleProduct(p._id)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            isSelected
                              ? "border-[#0F172A] bg-[#0F172A] text-white"
                              : "border-slate-300"
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3" />}
                        </span>
                        <span className="truncate font-medium text-slate-800">
                          {p.title}
                        </span>
                      </button>
                      <span className="shrink-0 font-semibold text-slate-600">
                        {formatBDT(p.price)}
                      </span>
                      {isSelected && (
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={qty}
                          onChange={(e) =>
                            updateItemQty(p._id, Number(e.target.value) || 1)
                          }
                          className="w-12 rounded border border-slate-300 px-1.5 py-0.5 text-center text-xs font-semibold"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pricing Preview */}
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
              <div>
                <p className="text-[11px] font-medium text-slate-500">
                  {isBn ? "রেগুলার মোট দাম" : "Regular Total"}
                </p>
                <p className="text-base font-bold text-slate-800">
                  {formatBDT(regularTotal)}
                </p>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  {isBn ? "কম্বো দাম (৳) *" : "Combo Price (৳) *"}
                </label>
                <input
                  type="number"
                  min={1}
                  value={comboPrice}
                  onChange={(e) => setComboPrice(e.target.value)}
                  placeholder="1490"
                  className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1 text-sm font-bold text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                />
              </div>
              {previewSavings > 0 && (
                <div className="col-span-2 text-xs font-semibold text-emerald-700">
                  {isBn
                    ? `কাস্টমার সেভ করবে: ${formatBDT(previewSavings)} (${Math.round((previewSavings / regularTotal) * 100)}% ছাড়)`
                    : `Customer saves: ${formatBDT(previewSavings)} (${Math.round((previewSavings / regularTotal) * 100)}% off)`}
                </div>
              )}
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={freeDelivery}
                onChange={(e) => setFreeDelivery(e.target.checked)}
                className="h-4 w-4 accent-[#0F172A]"
              />
              <span>
                {isBn
                  ? "এই কম্বো প্যাকেজে ফ্রি ডেলিভারি ব্যাজ দেখান"
                  : "Show Free Delivery badge on this combo"}
              </span>
            </label>

            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {creating
                ? isBn
                  ? "তৈরি হচ্ছে..."
                  : "Creating..."
                : isBn
                  ? "কম্বো প্যাকেজ পাবলিশ করুন"
                  : "Publish Combo Package"}
            </button>
          </div>
        </form>

        {/* Existing Combo Packages List */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#F59E0B]" />
              <h2 className="text-sm font-bold text-[#0F172A]">
                {isBn ? "পাবলিশ করা রেডি কম্বো প্যাকেজসমূহ" : "Published Combo Packages"}
              </h2>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
              {packages.length}
            </span>
          </div>

          {packages.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 py-12 text-center">
              <Gift className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">
                {isBn ? "এখনো কোনো রেডি কম্বো প্যাকেজ নেই" : "No combo packages yet"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isBn
                  ? "বাম পাশের ফর্ম থেকে ২–৩টি প্রোডাক্ট দিয়ে প্রথম কম্বো প্যাকেজ তৈরি করুন।"
                  : "Use the form on the left to bundle 2–3 products into your first combo."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {packages.map((pkg) => {
                const savings = Math.max(0, pkg.regularPrice - pkg.comboPrice);
                return (
                  <div
                    key={pkg._id}
                    className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[#0F172A] px-2 py-0.5 text-[10px] font-bold text-white">
                          {pkg.badge}
                        </span>
                        <h3 className="truncate text-sm font-bold text-[#0F172A]">
                          {pkg.title}
                        </h3>
                        {pkg.freeDelivery && (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                            {isBn ? "ফ্রি ডেলিভারি" : "Free Delivery"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {pkg.items
                          .map((i) => `${i.title} ×${i.quantity}`)
                          .join(" + ")}
                      </p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-[#0F172A]">
                          {formatBDT(pkg.comboPrice)}
                        </span>
                        {pkg.regularPrice > pkg.comboPrice && (
                          <>
                            <span className="text-slate-400 line-through">
                              {formatBDT(pkg.regularPrice)}
                            </span>
                            <span className="font-semibold text-emerald-600">
                              {isBn
                                ? `সেভ ${formatBDT(savings)}`
                                : `Save ${formatBDT(savings)}`}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(pkg)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          pkg.isActive
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                        }`}
                      >
                        {pkg.isActive
                          ? isBn
                            ? "চালু আছে"
                            : "Active"
                          : isBn
                            ? "বন্ধ"
                            : "Paused"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(pkg._id)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 transition hover:bg-rose-50"
                        title={isBn ? "ডিলিট করুন" : "Delete"}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
