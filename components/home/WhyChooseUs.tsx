"use client";

import Link from "next/link";
import { MessageCircle, PhoneCall } from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

const SUPPORT_PHONE =
  process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+880 1XXX-XXXXXX";
const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || SUPPORT_PHONE;

export default function WhyChooseUs() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const cleanWa = WHATSAPP_NUMBER.replace(/[^\d]/g, "");

  return (
    <section
      aria-label="Direct order assistance"
      className="w-full border-t border-slate-200/70 bg-white"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 xl:px-10">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-slate-200/80 bg-[#FAF9F6] p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A7B4F]">
              {isBn ? "সরাসরি অর্ডার সাপোর্ট" : "Direct Order Help"}
            </p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#09090B] sm:text-2xl">
              {isBn
                ? "অর্ডার করতে সাহায্য লাগবে? সরাসরি কল বা WhatsApp করুন"
                : "Need help ordering? Call or message us on WhatsApp"}
            </h2>
            <p className="mt-1.5 text-xs leading-5 text-slate-600 sm:text-sm">
              {isBn
                ? "যেকোনো প্রোডাক্টের সাইজ, দাম বা ডেলিভারি সম্পর্কে জানতে আমাদের টিম সবসময় প্রস্তুত।"
                : "Our support team is ready to help with sizing, delivery times, or instant phone orders."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`tel:${SUPPORT_PHONE.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-[#09090B] transition hover:border-black hover:bg-black hover:text-white"
            >
              <PhoneCall className="h-4 w-4" />
              {isBn ? "কল করুন" : "Call Now"}
            </a>

            {cleanWa ? (
              <a
                href={`https://wa.me/${cleanWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                {isBn ? "WhatsApp-এ অর্ডার করুন" : "Order on WhatsApp"}
              </a>
            ) : (
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                {isBn ? "যোগাযোগ করুন" : "Contact Us"}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
