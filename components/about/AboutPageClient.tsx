"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Compass,
  Headphones,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Target,
  Truck,
} from "lucide-react";

import type { AboutPageContent } from "@/lib/about-settings";
import { useLanguage } from "@/providers/LanguageProvider";

interface AboutPageClientProps {
  siteName: string;
  content: AboutPageContent;
  productCount: number;
  categoryCount: number;
}

export default function AboutPageClient({
  siteName,
  content,
  productCount,
  categoryCount,
}: AboutPageClientProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const stats = [
    {
      value: productCount > 0 ? `${productCount}+` : "100+",
      label: isBn ? "মানসম্মত প্রোডাক্ট" : "Curated Products",
    },
    {
      value: categoryCount > 0 ? `${categoryCount}+` : "5+",
      label: isBn ? "ক্যাটাগরি" : "Categories",
    },
    {
      value: content.happyCustomers,
      label: isBn ? "সন্তুষ্ট কাস্টমার" : "Happy Customers",
    },
    {
      value: content.deliveryDistricts,
      label: isBn ? "জেলায় ডেলিভারি" : "Districts Covered",
    },
  ];

  const pillars = [
    {
      icon: ShieldCheck,
      color: "bg-emerald-50 text-emerald-700",
      title: isBn ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery",
      desc: isBn
        ? "পণ্য হাতে পেয়ে যাচাই করে তারপর টাকা পরিশোধ করার নিশ্চয়তা।"
        : "Inspect your order at your doorstep before paying a single taka.",
    },
    {
      icon: Truck,
      color: "bg-sky-50 text-sky-700",
      title: isBn ? "দ্রুত হোম ডেলিভারি" : "Fast Delivery",
      desc: isBn
        ? "ঢাকার ভেতরে ২৪–৪৮ ঘণ্টা এবং সারাদেশে ২–৩ দিনের মধ্যে ডেলিভারি।"
        : "24–48 hrs inside Dhaka and 2–3 days nationwide via trusted couriers.",
    },
    {
      icon: RotateCcw,
      color: "bg-amber-50 text-amber-700",
      title: isBn ? "৭ দিনে সহজ রিটার্ন" : "Easy 7-Day Returns",
      desc: isBn
        ? "সাইজ বা পণ্যে কোনো সমস্যা থাকলে ঝামেলা ছাড়াই সহজ এক্সচেঞ্জ।"
        : "Simple, hassle-free return or exchange if anything is not right.",
    },
    {
      icon: Headphones,
      color: "bg-indigo-50 text-indigo-700",
      title: isBn ? "সপ্তাহে ৭ দিন সাপোর্ট" : "Dedicated Support",
      desc: isBn
        ? "অর্ডার বা ডেলিভারি সংক্রান্ত যেকোনো প্রশ্নে আমাদের টিম সবসময় পাশে আছে।"
        : "Friendly support via phone and WhatsApp whenever you need help.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0F172A]">
      {/* ================= HERO SECTION ================= */}
      <section className="border-b border-slate-200/80 bg-[#0F172A] text-white">
        <div className="mx-auto grid max-w-[1400px] items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center rounded-md bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-400">
              {isBn ? content.badgeBn : content.badgeEn}
            </span>

            <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {isBn ? content.headlineBn : content.headlineEn}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base sm:leading-7">
              {isBn ? content.subtitleBn : content.subtitleEn}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-[#0F172A] transition hover:bg-slate-100"
              >
                {isBn ? "সব প্রোডাক্ট দেখুন" : "Explore Products"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-5 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                {isBn ? "যোগাযোগ করুন" : "Contact Us"}
              </Link>
            </div>
          </div>

          {/* Right Visual: Custom Store Photo or Editorial Brand Card */}
          <div className="lg:col-span-5">
            {content.imageUrl ? (
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-xl border border-white/15 bg-slate-900 shadow-2xl">
                <Image
                  src={content.imageUrl}
                  alt={siteName}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm sm:p-7">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  {siteName}
                </p>
                <p className="mt-2 text-lg font-extrabold leading-snug text-white sm:text-xl">
                  {isBn
                    ? "প্রতিটি অর্ডারে শতভাগ মান ও বিশ্বাসের নিশ্চয়তা।"
                    : "Quality checked, packed with care, delivered across Bangladesh."}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {stats.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-white/10 bg-white/[0.04] p-3.5"
                    >
                      <p className="text-xl font-black text-white sm:text-2xl">
                        {item.value}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-300">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= STATS BAR (Shown when custom image is used) ================= */}
      {content.imageUrl && (
        <section className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:px-8">
            {stats.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 bg-[#FAF9F6] p-4 text-center"
              >
                <p className="text-2xl font-black text-[#0F172A] sm:text-3xl">
                  {item.value}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ================= STORY + MISSION & VISION ================= */}
      <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Brand Story */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              {isBn ? "আমাদের গল্প" : "Our Story"}
            </span>
            <h2 className="mt-2 text-xl font-black tracking-tight text-[#0F172A] sm:text-2xl">
              {isBn ? content.storyTitleBn : content.storyTitleEn}
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-[15px]">
              {isBn ? content.storyBodyBn : content.storyBodyEn}
            </p>
          </div>

          {/* Mission & Vision */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex-1 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F172A] text-amber-400">
                  <Target className="h-4 w-4" />
                </span>
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  {isBn ? "আমাদের লক্ষ্য (Mission)" : "Our Mission"}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {isBn ? content.missionBn : content.missionEn}
              </p>
            </div>

            <div className="flex-1 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                  <Compass className="h-4 w-4" />
                </span>
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  {isBn ? "আমাদের ভিশন (Vision)" : "Our Vision"}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {isBn ? content.visionBn : content.visionEn}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= WHY CHOOSE US ================= */}
      <section className="border-y border-slate-200/80 bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="mb-6 sm:mb-8">
            <h2 className="text-xl font-black tracking-tight text-[#0F172A] sm:text-2xl">
              {isBn
                ? `কেন ${siteName} থেকে কিনবেন?`
                : `Why Shop With ${siteName}?`}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-5 transition hover:border-slate-300"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-extrabold text-[#0F172A] sm:text-base">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600 sm:text-sm">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= STORE CONTACT INFO ================= */}
      <section className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:grid-cols-2 sm:p-7 lg:grid-cols-4">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
              <Phone className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-500">
                {isBn ? "ফোন নম্বর" : "Phone"}
              </p>
              <a
                href={`tel:${content.phone.replace(/\s+/g, "")}`}
                className="mt-0.5 block text-sm font-bold text-[#0F172A] hover:underline"
              >
                {content.phone}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
              <Mail className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-500">
                {isBn ? "ইমেইল" : "Email"}
              </p>
              <a
                href={`mailto:${content.email}`}
                className="mt-0.5 block text-sm font-bold text-[#0F172A] hover:underline"
              >
                {content.email}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
              <MapPin className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-500">
                {isBn ? "ঠিকানা" : "Location"}
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                {isBn ? content.addressBn : content.addressEn}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A]">
              <Clock className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-500">
                {isBn ? "সময়সূচি" : "Business Hours"}
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                {isBn ? content.businessHoursBn : content.businessHoursEn}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
