"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { LanguageSwitcher } from "./LanguageSwitcher";

const emptySubscribe = () => () => {};

interface HeaderProps {
  locale: Locale;
  dict: Dictionary["nav"];
  isAuthenticated: boolean;
  isAdmin: boolean;
}

export function Header({
  locale,
  dict,
  isAuthenticated,
  isAdmin,
}: HeaderProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const totalItems = useCartStore((state) => state.getTotalItems());

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  }

  const navLinks = [
    { href: "/", label: dict.home },
    { href: "/shop", label: dict.shop },
    { href: "/shop?sort=newest", label: dict.newArrivals },
    { href: "/shop?sort=popular", label: dict.bestSellers },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Mobile Menu Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label={dict.menu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-charcoal hover:bg-surface lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-black tracking-tight text-charcoal"
          >
            <span className="inline-block h-3 w-3 rounded-sm bg-lime" />
            <span>SPORTIVA</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-charcoal/80 transition-colors hover:text-charcoal"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Search */}
        <form
          onSubmit={handleSearch}
          className="hidden max-w-xs flex-1 items-center md:flex"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={dict.searchPlaceholder}
              className="h-10 w-full rounded-xl border border-border bg-surface ps-9 pe-3 text-sm text-charcoal placeholder:text-muted focus:border-charcoal focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <LanguageSwitcher locale={locale} />

          {isAdmin && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-lg bg-charcoal px-3 py-2 text-xs font-bold text-lime transition-opacity hover:opacity-90 sm:inline-flex"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{dict.admin}</span>
            </Link>
          )}

          <Link
            href="/account/wishlist"
            aria-label={dict.wishlist}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-charcoal transition-colors hover:bg-surface"
          >
            <Heart className="h-5 w-5" />
          </Link>

          <Link
            href={isAuthenticated ? "/account" : "/login"}
            aria-label={isAuthenticated ? dict.account : dict.login}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-charcoal transition-colors hover:bg-surface"
          >
            <User className="h-5 w-5" />
          </Link>

          <Link
            href="/cart"
            aria-label={dict.cart}
            className="relative inline-flex h-10 items-center gap-2 rounded-xl bg-charcoal px-3.5 text-sm font-semibold text-white transition-colors hover:bg-charcoal-soft"
          >
            <ShoppingBag className="h-4 w-4 text-lime" />
            <span className="hidden sm:inline">{dict.cart}</span>
            {mounted && totalItems > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1.5 text-xs font-bold text-charcoal">
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: locale === "ar" ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: locale === "ar" ? "100%" : "-100%" }}
              transition={{ type: "tween", duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-80 max-w-[85vw] flex-col bg-white p-5 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="flex items-center gap-2 text-lg font-black text-charcoal">
                  <span className="inline-block h-2.5 w-2.5 rounded-sm bg-lime" />
                  SPORTIVA
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label={dict.close}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-surface cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSearch} className="mt-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={dict.searchPlaceholder}
                    className="h-10 w-full rounded-xl border border-border bg-surface ps-9 pe-3 text-sm focus:border-charcoal focus:bg-white focus:outline-none"
                  />
                </div>
              </form>

              <nav className="mt-6 flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-base font-semibold text-charcoal hover:bg-surface"
                  >
                    {link.label}
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="mt-2 flex items-center gap-2 rounded-xl bg-charcoal px-3 py-2.5 text-sm font-bold text-lime"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>{dict.admin}</span>
                  </Link>
                )}
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}