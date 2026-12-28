"use client";

import Image from "next/image";

import { useLanguage } from "@/providers/LanguageProvider";

const items = [
  {
    image: "/images/trust/fast-delivery.jpg",
    en: "Fast Delivery Nationwide",
    enSub: "24–72 hrs across Bangladesh",
    bn: "সারাদেশে দ্রুত ডেলিভারি",
    bnSub: "২৪–৭২ ঘণ্টার মধ্যে হোম ডেলিভারি",
    cardClass: "border-sky-100 bg-sky-50/40 hover:border-sky-300",
  },
  {
    image: "/images/trust/cash-on-delivery.jpg",
    en: "Cash on Delivery",
    enSub: "Inspect first, pay at doorstep",
    bn: "ক্যাশ অন ডেলিভারি",
    bnSub: "পণ্য হাতে পেয়ে টাকা পরিশোধ",
    cardClass: "border-emerald-100 bg-emerald-50/40 hover:border-emerald-300",
  },
  {
    image: "/images/trust/easy-returns.jpg",
    en: "Easy 7-Day Returns",
    enSub: "Hassle-free exchange policy",
    bn: "৭ দিনে সহজ রিটার্ন",
    bnSub: "যেকোনো সমস্যায় সহজ এক্সচেঞ্জ",
    cardClass: "border-amber-100 bg-amber-50/40 hover:border-amber-300",
  },
  {
    image: "/images/trust/support-247.jpg",
    en: "24/7 Support",
    enSub: "Dedicated help 7 days a week",
    bn: "সপ্তাহে ৭ দিন সাপোর্ট",
    bnSub: "যেকোনো প্রয়োজনে তাৎক্ষণিক সহায়তা",
    cardClass: "border-indigo-100 bg-indigo-50/40 hover:border-indigo-300",
  },
];

export default function TrustStrip() {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  return (
    <section
      aria-label="Store guarantees"
      className="w-full border-y border-slate-200/80 bg-white py-6 sm:py-8"
    >
      <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-3 px-4 sm:gap-4 sm:px-6 lg:grid-cols-4 lg:px-8 xl:px-10">
        {items.map((item) => (
          <div
            key={item.en}
            className={`group flex flex-col items-center gap-2.5 rounded-xl border p-3.5 text-center transition duration-200 hover:-translate-y-0.5 hover:shadow-sm sm:flex-row sm:items-center sm:gap-3.5 sm:p-4 sm:text-left ${item.cardClass}`}
          >
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-black/5 sm:h-16 sm:w-16">
              <Image
                src={item.image}
                alt={isBn ? item.bn : item.en}
                fill
                sizes="64px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>

            <div className="min-w-0">
              <h3 className="text-xs font-extrabold leading-snug text-[#0F172A] sm:text-sm">
                {isBn ? item.bn : item.en}
              </h3>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-slate-600 sm:text-xs">
                {isBn ? item.bnSub : item.enSub}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
