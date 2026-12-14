"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Tag,
  Users,
  X,
} from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { logoutAction } from "@/actions/auth";

interface AdminShellProps {
  locale: Locale;
  children: ReactNode;
}

export function AdminShell({ locale, children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {
      href: "/admin",
      label: locale === "ar" ? "نظرة عامة" : "Overview",
      icon: LayoutDashboard,
    },
    {
      href: "/admin/products",
      label: locale === "ar" ? "المنتجات والمخزون" : "Products & Stock",
      icon: Package,
    },
    {
      href: "/admin/categories",
      label: locale === "ar" ? "التصنيفات" : "Categories",
      icon: FolderTree,
    },
    {
      href: "/admin/orders",
      label: locale === "ar" ? "الطلبات" : "Orders",
      icon: ShoppingCart,
    },
    {
      href: "/admin/customers",
      label: locale === "ar" ? "العملاء" : "Customers",
      icon: Users,
    },
    {
      href: "/admin/coupons",
      label: locale === "ar" ? "الكوبونات" : "Coupons",
      icon: Tag,
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-charcoal p-4 text-white">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <Link href="/admin" className="flex items-center gap-2 text-lg font-black">
            <span className="inline-block h-3 w-3 rounded-sm bg-lime" />
            <span>SPORTIVA ADMIN</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-white/70 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-lime text-charcoal font-bold"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 pt-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>{locale === "ar" ? "العودة للمتجر" : "Back to Store"}</span>
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/10 cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>{locale === "ar" ? "تسجيل الخروج" : "Sign Out"}</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-64 shadow-xl"
          >
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Panel */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-border bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-black text-charcoal">
            SPORTIVA ADMIN
          </span>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}