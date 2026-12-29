"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";

import type { AboutPageContent } from "@/lib/about-settings";
import { useLanguage } from "@/providers/LanguageProvider";

interface ContactPageClientProps {
  siteName: string;
  contact: AboutPageContent;
}

export default function ContactPageClient({
  siteName,
  contact,
}: ContactPageClientProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const cleanWa = contact.phone.replace(/[^\d]/g, "");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    if (!name || !email || !subject || !message) {
      form.reportValidity();
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });

      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !result?.success) {
        setErrorMessage(
          result?.message ||
            (isBn
              ? "মেসেজ পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
              : "Unable to send your message right now. Please try again.")
        );
        return;
      }

      setSubmitted(true);
      form.reset();
    } catch {
      setErrorMessage(
        isBn
          ? "নেটওয়ার্ক সমস্যা হয়েছে। আবার চেষ্টা করুন।"
          : "Network error. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0F172A]">
      {/* ================= HERO HEADER ================= */}
      <section className="border-b border-slate-200/80 bg-[#0F172A] text-white">
        <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-md bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-400">
              {isBn ? "২৪/৭ কাস্টমার সাপোর্ট" : "Customer Support"}
            </span>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              {isBn ? "আমাদের সাথে যোগাযোগ করুন" : "Get in Touch With Us"}
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-slate-300 sm:text-base">
              {isBn
                ? `${siteName}-এর যেকোনো পণ্য, অর্ডার বা ডেলিভারি সংক্রান্ত প্রশ্নে সরাসরি কল, WhatsApp অথবা মেসেজ করুন।`
                : `Have a question about an order, delivery, or product at ${siteName}? Reach out anytime via phone, WhatsApp, or email.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`tel:${contact.phone.replace(/\s+/g, "")}`}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-[#0F172A] transition hover:bg-slate-100"
            >
              <Phone className="h-4 w-4" />
              {isBn ? "সরাসরি কল করুন" : "Call Now"}
            </a>

            {cleanWa && (
              <a
                href={`https://wa.me/${cleanWa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                {isBn ? "WhatsApp মেসেজ" : "Chat on WhatsApp"}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ================= MAIN CONTENT ================= */}
      <section className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* LEFT: Direct Contact Details */}
          <div className="space-y-3.5 lg:col-span-5">
            <a
              href={`tel:${contact.phone.replace(/\s+/g, "")}`}
              className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-[#0F172A]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                <Phone className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-500">
                  {isBn ? "ফোন নম্বর" : "Phone Number"}
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-[#0F172A] sm:text-base">
                  {contact.phone}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {isBn
                    ? "অর্ডার ও তাৎক্ষণিক সহায়তার জন্য"
                    : "Direct hotline for order help"}
                </p>
              </div>
            </a>

            <a
              href={`mailto:${contact.email}`}
              className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-[#0F172A]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-500">
                  {isBn ? "ইমেইল" : "Email Address"}
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-[#0F172A] sm:text-base">
                  {contact.email}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {isBn
                    ? "আমরা দ্রুত উত্তর দিয়ে থাকি"
                    : "We usually reply within a few hours"}
                </p>
              </div>
            </a>

            <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-500">
                  {isBn ? "ঠিকানা" : "Store Location"}
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-[#0F172A] sm:text-base">
                  {isBn ? contact.addressBn : contact.addressEn}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {isBn
                    ? "সারাদেশের ৬৪ জেলায় হোম ডেলিভারি"
                    : "Nationwide delivery across 64 districts"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                <Clock className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-500">
                  {isBn ? "খোলা থাকার সময়" : "Business Hours"}
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-[#0F172A] sm:text-base">
                  {isBn ? contact.businessHoursBn : contact.businessHoursEn}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: Clean Contact Form */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7 lg:col-span-7">
            <h2 className="text-lg font-extrabold text-[#0F172A] sm:text-xl">
              {isBn ? "আমাদের মেসেজ পাঠান" : "Send Us a Message"}
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {isBn
                ? "নিচের ফর্মটি পূরণ করে পাঠিয়ে দিন, আমাদের টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে।"
                : "Fill out the form below and our team will get back to you shortly."}
            </p>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h3 className="mt-3 text-base font-extrabold text-emerald-950">
                  {isBn
                    ? "আপনার মেসেজ সফলভাবে পাঠানো হয়েছে!"
                    : "Message Sent Successfully!"}
                </h3>
                <p className="mt-1 text-xs text-emerald-800 sm:text-sm">
                  {isBn
                    ? "ধন্যবাদ! আমাদের সাপোর্ট টিম খুব শীঘ্রই আপনার সাথে যোগাযোগ করবে।"
                    : "Thank you for reaching out. Our support team will reply soon."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 inline-flex h-9 items-center rounded-lg bg-[#0F172A] px-4 text-xs font-bold text-white hover:bg-slate-800"
                >
                  {isBn ? "আরেকটি মেসেজ পাঠান" : "Send Another Message"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      {isBn ? "আপনার নাম *" : "Your Name *"}
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      placeholder={isBn ? "আপনার নাম লিখুন" : "John Doe"}
                      className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-[#0F172A] outline-none transition focus:border-[#0F172A] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block text-xs font-bold text-slate-700"
                    >
                      {isBn ? "ইমেইল *" : "Email Address *"}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-[#0F172A] outline-none transition focus:border-[#0F172A] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    {isBn ? "বিষয় *" : "Subject *"}
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    placeholder={
                      isBn
                        ? "যেমন: অর্ডার স্ট্যাটাস / প্রোডাক্ট সম্পর্কে জানতে চাই"
                        : "Order inquiry or product question"
                    }
                    className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-[#0F172A] outline-none transition focus:border-[#0F172A] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    {isBn ? "আপনার মেসেজ *" : "Message *"}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    placeholder={
                      isBn
                        ? "বিস্তারিত লিখুন..."
                        : "Write your message here..."
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-sm text-[#0F172A] outline-none transition focus:border-[#0F172A] focus:bg-white"
                  />
                </div>

                {errorMessage && (
                  <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-6 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60 sm:w-auto"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {isSubmitting
                    ? isBn
                      ? "পাঠানো হচ্ছে..."
                      : "Sending..."
                    : isBn
                      ? "মেসেজ পাঠান"
                      : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
