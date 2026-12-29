"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Boxes,
  Gift,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Package,
  PhoneMissed,
  PlusSquare,
  Rocket,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tags,
  TicketPercent,
  Users,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";

import { isAdminRole } from "@/lib/roles";
import { useLanguage } from "@/providers/LanguageProvider";

const menuItems = [
  {
    label: "Dashboard",
    labelBn: "ড্যাশবোর্ড",
    href: "/admin",
    icon: LayoutDashboard,
    color: "text-sky-400",
    adminOnly: false,
  },
  {
    label: "Products",
    labelBn: "প্রোডাক্টসমূহ",
    href: "/admin/products",
    icon: Package,
    color: "text-indigo-400",
    adminOnly: false,
  },
  {
    label: "Inventory",
    labelBn: "ইনভেন্টরি ও স্টক",
    href: "/admin/inventory",
    icon: Boxes,
    color: "text-amber-400",
    adminOnly: false,
  },
  {
    label: "Categories",
    labelBn: "ক্যাটাগরি",
    href: "/admin/categories",
    icon: Tags,
    color: "text-teal-400",
    adminOnly: false,
  },
  {
    label: "Orders",
    labelBn: "অর্ডারসমূহ",
    href: "/admin/orders",
    icon: ShoppingCart,
    color: "text-emerald-400",
    adminOnly: false,
  },
  {
    label: "New Phone Order",
    labelBn: "ফোন/ইনবক্স অর্ডার",
    href: "/admin/orders/new",
    icon: PlusSquare,
    color: "text-lime-400",
    adminOnly: false,
  },
  {
    label: "Incomplete Orders",
    labelBn: "অসম্পূর্ণ অর্ডার",
    href: "/admin/abandoned",
    icon: PhoneMissed,
    color: "text-orange-400",
    adminOnly: false,
  },
  {
    label: "Coupons",
    labelBn: "কুপন কোড",
    href: "/admin/coupons",
    icon: TicketPercent,
    color: "text-rose-400",
    adminOnly: false,
  },
  {
    label: "Combos & Bundles",
    labelBn: "কম্বো ও বান্ডেল",
    href: "/admin/combos",
    icon: Gift,
    color: "text-amber-400",
    adminOnly: false,
  },
  {
    label: "Landing Pages",
    labelBn: "ল্যান্ডিং পেজ",
    href: "/admin/landing-pages",
    icon: Rocket,
    color: "text-fuchsia-400",
    adminOnly: false,
  },
  {
    label: "Users",
    labelBn: "ইউজার",
    href: "/admin/users",
    icon: Users,
    color: "text-cyan-400",
    adminOnly: true,
  },
  {
    label: "Hero",
    labelBn: "হিরো ব্যানার",
    href: "/admin/hero",
    icon: ImageIcon,
    color: "text-violet-400",
    adminOnly: false,
  },
  {
    label: "Marketing & Analytics",
    labelBn: "মার্কেটিং ও ট্র্যাকিং",
    href: "/admin/marketing",
    icon: BarChart3,
    color: "text-blue-400",
    adminOnly: true,
  },
  {
    label: "Settings",
    labelBn: "সেটিংস",
    href: "/admin/settings",
    icon: Settings,
    color: "text-slate-300",
    adminOnly: true,
  },
];

interface AdminSidebarProps {
  onNavigate?: () => void;
  mobile?: boolean;
}

export default function AdminSidebar({
  onNavigate,
  mobile = false,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { locale } = useLanguage();
  const isBn = locale === "bn";
  const isAdmin = isAdminRole(session?.user?.role);

  const visibleMenuItems = menuItems.filter(
    (item) => !item.adminOnly || isAdmin
  );

  return (
    <aside
      className={
        mobile
          ? "flex h-full w-64 flex-col bg-[#0F172A] text-slate-200"
          : "fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-800 bg-[#0F172A] text-slate-200"
      }
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-800 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-600 text-white">
          <ShoppingBag className="h-4 w-4" />
        </div>
        <Link
          href="/admin"
          onClick={onNavigate}
          className="text-lg font-extrabold tracking-tight text-white"
        >
          STORE<span className="text-indigo-400">.</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {visibleMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/admin" || item.href === "/admin/orders"
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? "text-white" : item.color
                }`}
              />
              <span className="truncate">
                {isBn ? item.labelBn : item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="border-t border-slate-800 p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="mb-1 flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <Store className="h-4 w-4 text-emerald-400" />
          {isBn ? "স্টোর দেখুন" : "Visit Store"}
        </Link>

        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" />
          {isBn ? "লগআউট" : "Sign Out"}
        </button>
      </div>
    </aside>
  );
}
