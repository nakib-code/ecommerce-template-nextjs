"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";

import { useCartHydrated, useCartStore } from "@/store/useCartStore";
import { useLanguage } from "@/providers/LanguageProvider";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import SmartSearchModal from "./SmartSearchModal";

import Logo from "./Logo";
import UserProfileDropdown from "./UserProfileDropdown";
import { navLinks } from "./nav-links";

interface DesktopNavProps {
  siteName?: string;
  logoUrl?: string;
  hasCombo?: boolean;
}

export default function DesktopNav({
  siteName = "NAKIVO",
  logoUrl = "",
  hasCombo = true,
}: DesktopNavProps) {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const isBn = locale === "bn";

  const hydrated = useCartHydrated();
  const storedItems = useCartStore((state) => state.getTotalItems());
  const totalItems = hydrated ? storedItems : 0;

  return (
    <div className="flex w-full items-center gap-6 xl:gap-8">
      {/* Logo */}
      <div className="shrink-0">
        <Logo siteName={siteName} logoUrl={logoUrl} />
      </div>

      {/* Navigation */}
      <nav className="flex shrink-0 items-center gap-5 xl:gap-7">
        {navLinks
          .filter((item) => hasCombo || item.href !== "/combo")
          .map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.title}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="group relative whitespace-nowrap py-2 text-sm font-semibold"
            >
              <span
                className={`transition-colors duration-200 ${
                  active
                    ? "text-[#0F172A]"
                    : "text-slate-600 group-hover:text-[#0F172A]"
                }`}
              >
                {isBn ? item.bn : item.title}
              </span>

              <span
                className={`absolute bottom-0 left-0 h-0.5 rounded-full bg-[#0F172A] transition-all duration-200 ${
                  active ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
          );
        })}
      </nav>

      {/* Right Side */}
      <div className="ml-auto flex min-w-0 shrink-0 items-center gap-2.5">
        {/* Language Switcher (EN | বাংলা) */}
        <LanguageSwitcher />

        {/* Search Modal */}
        <SmartSearchModal />

        {/* Cart */}
        <Link
          href="/cart"
          aria-label={`Shopping cart${
            totalItems > 0 ? `, ${totalItems} items` : ""
          }`}
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-slate-100/80 text-slate-800 transition hover:bg-slate-200/80 hover:text-[#0F172A]"
        >
          <ShoppingBag size={19} strokeWidth={2.2} />

          {totalItems > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-md bg-rose-600 px-1 text-[10px] font-bold text-white shadow-xs">
              {totalItems > 99 ? "99+" : totalItems}
            </span>
          )}
        </Link>

        {/* User Profile / Login */}
        <UserProfileDropdown />
      </div>
    </div>
  );
}
