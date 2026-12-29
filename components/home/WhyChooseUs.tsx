"use client";

import Link from "next/link";
import { MessageCircle, PhoneCall } from "lucide-react";

import { useLanguage } from "@/providers/LanguageProvider";

const SUPPORT_PHONE =
  process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+880 1XXX-XXXXXX";
const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || SUPPORT_PHONE;

interface WhyChooseUsProps {
  supportPhone?: string;
}

export default function WhyChooseUs({ supportPhone }: WhyChooseUsProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const resolvedPhone = supportPhone?.trim() || SUPPORT_PHONE;
  const cleanWa = (supportPhone?.trim() || WHATSAPP_NUMBER).replace(/[^\d]/g, "");

  return (
    <section
      aria-label="Direct order assistance"
      className="w-full border-t border-slate-200/70 bg-white"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200/80 bg-[#FAF9F6] p-5 sm:p-7 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A7B4F]">
              {isBn ? "সরাসরি অর্ডার সাপোর্ট" : "Direct Order Help"}
            </p>
            <h2 className="mt-1 text-lg font-extrabold tracking-tight text-[#0F172A] sm:text-2xl">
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

          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto sm:gap-3">
            <a
              href={`tel:${resolvedPhone.replace(/\s+/g, "")}`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0F172A] transition hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-white sm:flex-none sm:px-5 sm:text-sm"
            >
              <PhoneCall className="h-4 w-4" />
              {isBn ? "কল করুন" : "Call Now"}
            </a>

            {cleanWa ? (
              <a
                href={`https://wa.me/${cleanWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 sm:flex-none sm:px-5 sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                {isBn ? "WhatsApp অর্ডার" : "Order on WhatsApp"}
              </a>
            ) : (
              <Link
                href="/contact"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 sm:flex-none sm:px-5 sm:text-sm"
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
