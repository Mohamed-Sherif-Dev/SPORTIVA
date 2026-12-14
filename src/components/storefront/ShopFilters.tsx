"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw, Search, X } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/Button";

interface CategoryOption {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
}

interface BrandOption {
  id: string;
  slug: string;
  name: string;
}

interface ColorOption {
  en: string;
  ar: string;
  hex: string | null;
}

interface ShopFiltersProps {
  locale: Locale;
  dict: Dictionary["shop"];
  categories: CategoryOption[];
  brands: BrandOption[];
  sizes: string[];
  colors: ColorOption[];
}

export function ShopFilters({
  locale,
  dict,
  categories,
  brands,
  sizes,
  colors,
}: ShopFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCategory = searchParams.get("category") ?? "";
  const activeBrand = searchParams.get("brand") ?? "";
  const activeSize = searchParams.get("size") ?? "";
  const activeColor = searchParams.get("color") ?? "";
  const activeInStock = searchParams.get("inStock") === "1";

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value.trim().length > 0) {
      params.set(key, value.trim());
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/shop?${params.toString()}`);
  }

  function handleSearchAndPrice(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());

    if (q.trim()) params.set("q", q.trim());
    else params.delete("q");

    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    else params.delete("minPrice");

    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
    else params.delete("maxPrice");

    params.delete("page");
    setMobileOpen(false);
    router.push(`/shop?${params.toString()}`);
  }

  function handleClearAll() {
    setQ("");
    setMinPrice("");
    setMaxPrice("");
    setMobileOpen(false);
    router.push("/shop");
  }

  const filterContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-charcoal">{dict.filters}</h2>
        <button
          type="button"
          onClick={handleClearAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-charcoal cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{dict.clearFilters}</span>
        </button>
      </div>

      {/* Search & Price Form */}
      <form onSubmit={handleSearchAndPrice} className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={locale === "ar" ? "ابحث في المنتجات..." : "Search products..."}
            className="h-10 w-full rounded-xl border border-border bg-white ps-9 pe-3 text-sm focus:border-charcoal focus:outline-none"
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
            {dict.priceRange}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder={dict.minPrice}
              className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm focus:border-charcoal focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder={dict.maxPrice}
              className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm focus:border-charcoal focus:outline-none"
            />
          </div>
          <Button type="submit" variant="primary" size="sm" fullWidth className="mt-2.5">
            {locale === "ar" ? "تطبيق البحث والسعر" : "Apply Search & Price"}
          </Button>
        </div>
      </form>

      {/* Availability */}
      <label className="flex items-center gap-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={activeInStock}
          onChange={(e) => updateParam("inStock", e.target.checked ? "1" : null)}
          className="h-4 w-4 rounded border-border accent-charcoal"
        />
        <span className="text-sm font-semibold text-charcoal">
          {dict.inStockOnly}
        </span>
      </label>

      {/* Categories */}
      <div>
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">
          {dict.category}
        </p>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => updateParam("category", null)}
            className={`rounded-xl px-3 py-2 text-start text-sm font-medium transition-colors cursor-pointer ${
              activeCategory === ""
                ? "bg-charcoal text-white font-bold"
                : "text-charcoal hover:bg-surface"
            }`}
          >
            {locale === "ar" ? "جميع الفئات" : "All Categories"}
          </button>
          {categories.map((cat) => {
            const selected = activeCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam("category", selected ? null : cat.slug)}
                className={`rounded-xl px-3 py-2 text-start text-sm font-medium transition-colors cursor-pointer ${
                  selected
                    ? "bg-charcoal text-white font-bold"
                    : "text-charcoal hover:bg-surface"
                }`}
              >
                {locale === "ar" ? cat.name_ar : cat.name_en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      <div>
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">
          {dict.brand}
        </p>
        <div className="flex flex-wrap gap-2">
          {brands.map((brand) => {
            const selected = activeBrand === brand.slug;
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => updateParam("brand", selected ? null : brand.slug)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  selected
                    ? "border-charcoal bg-charcoal text-white"
                    : "border-border bg-white text-charcoal hover:bg-surface"
                }`}
              >
                {brand.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sizes */}
      {sizes.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">
            {dict.size}
          </p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((sz) => {
              const selected = activeSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => updateParam("size", selected ? null : sz)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                    selected
                      ? "border-charcoal bg-lime text-charcoal"
                      : "border-border bg-white text-charcoal hover:bg-surface"
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Colors */}
      {colors.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">
            {dict.color}
          </p>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => {
              const selected = activeColor === c.en;
              return (
                <button
                  key={c.en}
                  type="button"
                  onClick={() => updateParam("color", selected ? null : c.en)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? "border-charcoal bg-charcoal text-white"
                      : "border-border bg-white text-charcoal hover:bg-surface"
                  }`}
                >
                  {c.hex && (
                    <span
                      className="h-3 w-3 rounded-full border border-black/20"
                      style={{ backgroundColor: c.hex }}
                    />
                  )}
                  <span>{locale === "ar" ? c.ar : c.en}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile Toggle */}
      <div className="lg:hidden">
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => setMobileOpen(true)}
        >
          <Filter className="h-4 w-4" />
          <span>{dict.filters}</span>
        </Button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 rounded-2xl border border-border bg-white p-5">
          {filterContent}
        </div>
      </aside>

      {/* Mobile Filter Modal */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 shadow-xl"
          >
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-surface cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}
    </>
  );
}