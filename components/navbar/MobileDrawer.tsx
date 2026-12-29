"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ChevronDown,
  Home,
  Info,
  Layers,
  Menu,
  Package,
  PhoneCall,
  ShoppingBag,
  Store,
  Truck,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCartHydrated, useCartStore } from "@/store/useCartStore";
import { useCategories } from "@/hooks/useCategories";
import { useLanguage } from "@/providers/LanguageProvider";

import Logo from "./Logo";
import { navLinks } from "./nav-links";
import UserProfileDropdown from "./UserProfileDropdown";
import SearchBar from "./SearchBar";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import SmartSearchModal from "./SmartSearchModal";

interface MobileDrawerProps {
  siteName?: string;
  logoUrl?: string;
}

export default function MobileDrawer({
  siteName = "NAKIVO",
  logoUrl = "",
}: MobileDrawerProps) {
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const [open, setOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);

  const hydrated = useCartHydrated();
  const storedItems = useCartStore((state) =>
    state.getTotalItems()
  );
  const totalItems = hydrated ? storedItems : 0;

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useCategories();

  const closeDrawer = () => {
    setOpen(false);
    setCategoryOpen(false);
  };

  return (
    <>
      {/* ========================================
          MOBILE TOP BAR
      ======================================== */}

      <div
        className="
          flex
          w-full
          min-w-0
          items-center
          justify-between
          gap-3
          lg:hidden
        "
      >
        {/* Logo */}

        <div className="min-w-0 shrink-0">
          <Logo siteName={siteName} logoUrl={logoUrl} />
        </div>

        {/* Right Actions */}

        <div
          className="
            ml-auto
            flex
            shrink-0
            items-center
            gap-2
          "
        >
          {/* Language Switcher */}
          <LanguageSwitcher />

          {/* Mobile Quick Search */}
          <SmartSearchModal />

          {/* Cart */}

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="
              relative
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-lg
              border
              border-slate-200/80
              bg-slate-100/80
              text-slate-800
              transition-colors
              hover:bg-slate-200/80
              hover:text-[#0F172A]
            "
          >
            <ShoppingBag size={19} strokeWidth={2.2} />

            {totalItems > 0 && (
              <span
                className="
                  absolute
                  -right-1.5
                  -top-1.5
                  flex
                  h-5
                  min-w-5
                  items-center
                  justify-center
                  rounded-md
                  bg-rose-600
                  px-1
                  text-[10px]
                  font-bold
                  text-white
                  shadow-xs
                "
              >
                {totalItems > 99
                  ? "99+"
                  : totalItems}
              </span>
            )}
          </Link>

          {/* Menu Button */}

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="
              h-10
              w-10
              shrink-0
              rounded-lg
              bg-[#0F172A]
              text-white
              hover:bg-[#4F46E5]
              hover:text-white
            "
          >
            <Menu size={20} strokeWidth={2.2} />
          </Button>
        </div>
      </div>

      {/* ========================================
          OVERLAY
      ======================================== */}

      {open && (
        <div
          onClick={closeDrawer}
          className="
            fixed
            inset-0
            z-40
            bg-black/40
            backdrop-blur-[2px]
          "
        />
      )}

      {/* ========================================
          MOBILE DRAWER
      ======================================== */}

      <aside
        aria-hidden={!open}
        inert={!open}
        className={`
          fixed
          left-0
          top-0
          z-50
          flex
          h-dvh
          w-80
          max-w-[85vw]
          flex-col
          bg-[#0F172A]
          text-slate-200
          shadow-2xl
          transition-transform
          duration-300
          ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Drawer Header with Logo & Brand Name */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo siteName={siteName} logoUrl={logoUrl} />
            <span className="truncate text-base font-extrabold tracking-tight text-white">
              {siteName}
            </span>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={closeDrawer}
            aria-label="Close menu"
            className="shrink-0 rounded-md text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <X size={22} />
          </Button>
        </div>

        {/* Search */}
        <div className="shrink-0 border-b border-slate-800 p-4">
          <SearchBar onSearch={closeDrawer} />
        </div>

        {/* Colorful Navigation */}
        <div className="flex-1 overflow-y-auto p-4">
          <nav className="space-y-1">
            {navLinks.map((item) => {
              if (item.title === "Categories") {
                return (
                  <div key={item.title}>
                    <button
                      type="button"
                      onClick={() =>
                        setCategoryOpen((previous) => !previous)
                      }
                      className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-semibold text-slate-200 transition hover:bg-slate-800 hover:text-white"
                    >
                      <span className="flex items-center gap-3">
                        <Layers className="h-4 w-4 text-teal-400" />
                        {isBn ? "ক্যাটাগরি" : "Categories"}
                      </span>

                      <ChevronDown
                        size={17}
                        className={`text-slate-400 transition-transform duration-200 ${
                          categoryOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {categoryOpen && (
                      <div className="ml-4 mt-1 space-y-1 border-l border-slate-700 pl-3">
                        {categoriesLoading ? (
                          <div className="px-3 py-2 text-xs text-slate-400">
                            {isBn ? "লোড হচ্ছে..." : "Loading categories..."}
                          </div>
                        ) : categoriesError ? (
                          <div className="px-3 py-2 text-xs text-rose-400">
                            {isBn ? "লোড করা যায়নি" : "Failed to load categories"}
                          </div>
                        ) : categories.length === 0 ? (
                          <div className="px-3 py-2 text-xs text-slate-400">
                            {isBn ? "কোনো ক্যাটাগরি নেই" : "No categories found"}
                          </div>
                        ) : (
                          categories.map((category) => (
                            <Link
                              key={category._id}
                              href={`/category/${category.slug}`}
                              onClick={closeDrawer}
                              className="block rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                            >
                              {category.name}
                            </Link>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              }

              if (!("href" in item)) {
                return null;
              }

              const meta: Record<
                string,
                { icon: typeof Home; color: string; bn: string }
              > = {
                Home: { icon: Home, color: "text-sky-400", bn: "হোম" },
                Shop: { icon: Store, color: "text-indigo-400", bn: "শপ" },
                Combo: { icon: Package, color: "text-amber-400", bn: "কম্বো অফার" },
                About: { icon: Info, color: "text-violet-400", bn: "আমাদের সম্পর্কে" },
                Contact: { icon: PhoneCall, color: "text-emerald-400", bn: "যোগাযোগ" },
              };
              const m = meta[item.title] ?? {
                icon: Store,
                color: "text-slate-400",
                bn: item.title,
              };
              const Icon = m.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  onClick={closeDrawer}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 hover:text-white"
                >
                  <Icon className={`h-4 w-4 ${m.color}`} />
                  {isBn ? m.bn : item.title}
                </Link>
              );
            })}

            {/* Track Order Shortcut */}
            <Link
              href="/track"
              onClick={closeDrawer}
              className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 hover:text-white"
            >
              <Truck className="h-4 w-4 text-rose-400" />
              {isBn ? "অর্ডার ট্র্যাক করুন" : "Track Order"}
            </Link>
          </nav>

          {/* User */}
          <div className="mt-5 border-t border-slate-800 pt-4">
            <UserProfileDropdown />
          </div>
        </div>
      </aside>
    </>
  );
}
