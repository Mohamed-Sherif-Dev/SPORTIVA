"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, LogOut, MapPin, Package, User } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { logoutAction } from "@/actions/auth";

interface AccountShellProps {
  locale: Locale;
  children: ReactNode;
}

export function AccountShell({ locale, children }: AccountShellProps) {
  const pathname = usePathname();

  const links = [
    {
      href: "/account",
      label: locale === "ar" ? "الملف الشخصي" : "Profile",
      icon: User,
    },
    {
      href: "/account/orders",
      label: locale === "ar" ? "طلباتي" : "Orders",
      icon: Package,
    },
    {
      href: "/account/addresses",
      label: locale === "ar" ? "العناوين المحفوظة" : "Addresses",
      icon: MapPin,
    },
    {
      href: "/account/wishlist",
      label: locale === "ar" ? "المفضلة" : "Wishlist",
      icon: Heart,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <aside className="space-y-2">
          <div className="rounded-2xl border border-border bg-white p-3 space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-charcoal text-lime"
                      : "text-charcoal hover:bg-surface"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <form action={logoutAction} className="pt-2 border-t border-border">
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>
                  {locale === "ar" ? "تسجيل الخروج" : "Sign Out"}
                </span>
              </button>
            </form>
          </div>
        </aside>

        <div className="lg:col-span-3">{children}</div>
      </div>
    </div>
  );
}