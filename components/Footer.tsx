"use client";

import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";

import { CookiePreferencesButton } from "@/components/marketing/CookieConsentBanner";
import { useLanguage } from "@/providers/LanguageProvider";

interface FooterCategory {
  name: string;
  slug: string;
}

interface FooterProps {
  siteName?: string;
  logoUrl?: string;
  categories?: FooterCategory[];
  hasCombo?: boolean;
  contactPhone?: string;
  contactEmail?: string;
  addressEn?: string;
  addressBn?: string;
}

export default function Footer({
  siteName = "NAKIVO",
  logoUrl = "",
  categories = [],
  hasCombo = true,
  contactPhone = "+880 1856-682104",
  contactEmail = "support@nakivo.com",
  addressEn = "Dhaka, Bangladesh",
  addressBn = "ঢাকা, বাংলাদেশ",
}: FooterProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const displayName = siteName.trim() || "NAKIVO";
  const initial = displayName.charAt(0).toUpperCase();

  const shopLinks = [
    { label: isBn ? "সব প্রোডাক্ট" : "All Products", href: "/products" },
    ...(hasCombo
      ? [{ label: isBn ? "কম্বো অফার" : "Combo Deals", href: "/combo" }]
      : []),
    ...categories.slice(0, 3).map((cat) => ({
      label: cat.name,
      href: `/category/${cat.slug}`,
    })),
  ];

  const supportLinks = [
    { label: isBn ? "অর্ডার ট্র্যাক করুন" : "Track Order", href: "/track" },
    { label: isBn ? "আমার অ্যাকাউন্ট" : "My Account", href: "/user" },
    { label: isBn ? "আমার অর্ডার" : "My Orders", href: "/user/orders" },
    { label: isBn ? "শপিং কার্ট" : "Shopping Cart", href: "/cart" },
  ];

  const companyLinks = [
    { label: isBn ? "আমাদের সম্পর্কে" : "About Us", href: "/about" },
    { label: isBn ? "সব দেখুন" : "Shop All", href: "/products" },
    { label: isBn ? "যোগাযোগ করুন" : "Contact Us", href: "/contact" },
  ];

  return (
    <footer className="border-t border-white/10 bg-[#0F172A] text-white">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-8 py-8 sm:py-10 lg:grid-cols-5 lg:gap-10 lg:py-12">
          {/* Brand & Contact */}
          <div className="lg:col-span-2">
            <Link
              href="/"
              aria-label={`${displayName} home`}
              className="group inline-flex items-center gap-3"
            >
              {logoUrl ? (
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1 transition-transform duration-300 group-hover:rotate-3">
                  <Image
                    src={logoUrl}
                    alt={displayName}
                    fill
                    sizes="40px"
                    className="object-contain p-1"
                  />
                </span>
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-base font-black text-[#0F172A] transition-transform duration-300 group-hover:rotate-3">
                  {initial}
                </span>
              )}

              <span className="text-xl font-black tracking-tight sm:text-2xl">
                {displayName}
                <span className="text-slate-400">.</span>
              </span>
            </Link>

            <p className="mt-3.5 max-w-md text-xs leading-6 text-slate-400 sm:text-sm">
              {isBn
                ? "মানসম্মত প্রোডাক্ট, আধুনিক স্টাইল এবং প্রতিদিনের প্রয়োজনীয় সবকিছু—এক জায়গায়। নিরাপদ ও সহজ অনলাইন শপিং অভিজ্ঞতা।"
                : "Discover quality products, modern style, and everyday essentials—all in one place. Simple, reliable online shopping."}
            </p>

            {/* Contact Information */}
            <div className="mt-4 space-y-2.5 sm:mt-5 sm:space-y-3">
              <a
                href={`mailto:${contactEmail}`}
                className="group flex w-fit items-center gap-2.5 text-xs text-slate-400 transition-colors hover:text-white sm:text-sm"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 transition-colors group-hover:bg-white group-hover:text-[#0F172A]">
                  <Mail size={14} />
                </span>
                {contactEmail}
              </a>

              <a
                href={`tel:${contactPhone.replace(/\s+/g, "")}`}
                className="group flex w-fit items-center gap-2.5 text-xs text-slate-400 transition-colors hover:text-white sm:text-sm"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 transition-colors group-hover:bg-white group-hover:text-[#0F172A]">
                  <Phone size={14} />
                </span>
                {contactPhone}
              </a>

              <div className="flex items-center gap-2.5 text-xs text-slate-400 sm:text-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5">
                  <MapPin size={14} />
                </span>
                {isBn ? addressBn : addressEn}
              </div>
            </div>
          </div>

          {/* Link Columns — Compact 2-col on Mobile, 3-col on Tablet/Desktop */}
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:col-span-3 lg:gap-8">
            <FooterColumn title={isBn ? "শপ" : "Shop"} links={shopLinks} />
            <FooterColumn
              title={isBn ? "কাস্টমার সাপোর্ট" : "Customer Support"}
              links={supportLinks}
            />
            <div className="col-span-2 border-t border-white/10 pt-5 sm:col-span-1 sm:border-t-0 sm:pt-0">
              <FooterColumn
                title={isBn ? "কোম্পানি" : "Company"}
                links={companyLinks}
              />
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col gap-3 border-t border-white/10 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {displayName}.{" "}
            {isBn ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/about" className="transition-colors hover:text-white">
              {isBn ? "আমাদের সম্পর্কে" : "About"}
            </Link>

            <Link
              href="/products"
              className="transition-colors hover:text-white"
            >
              {isBn ? "শপ" : "Shop"}
            </Link>

            <Link
              href="/contact"
              className="group inline-flex items-center gap-1 transition-colors hover:text-white"
            >
              {isBn ? "যোগাযোগ" : "Contact"}
              <ArrowUpRight
                size={12}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>

            <CookiePreferencesButton />
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: {
    label: string;
    href: string;
  }[];
}) {
  return (
    <div>
      <h3 className="text-xs font-bold uppercase tracking-wider text-white sm:text-sm sm:normal-case sm:tracking-normal">
        {title}
      </h3>

      <ul className="mt-3.5 space-y-2.5 sm:mt-4 sm:space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="group inline-flex items-center gap-1 text-xs text-slate-400 transition-colors duration-200 hover:text-white sm:text-sm"
            >
              {link.label}
              <ArrowUpRight
                size={12}
                className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
