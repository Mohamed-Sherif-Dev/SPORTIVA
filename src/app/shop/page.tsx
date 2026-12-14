import type { Metadata } from "next";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import {
  getActiveBrands,
  getActiveCategories,
  getAvailableFilterOptions,
  getProducts,
  type ProductSortOption,
} from "@/services/catalog";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { ShopFilters } from "@/components/storefront/ShopFilters";
import { ProductCard } from "@/components/storefront/ProductCard";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse sportswear, running shoes, gym equipment, accessories, and sports nutrition at SPORTIVA.",
};

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSingleParam(
  val: string | string[] | undefined
): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const { locale, dict } = await getI18n();

  const categorySlug = getSingleParam(params.category);
  const brandSlug = getSingleParam(params.brand);
  const q = getSingleParam(params.q);
  const minPriceRaw = getSingleParam(params.minPrice);
  const maxPriceRaw = getSingleParam(params.maxPrice);
  const size = getSingleParam(params.size);
  const color = getSingleParam(params.color);
  const inStockOnly = getSingleParam(params.inStock) === "1";
  const sortRaw = getSingleParam(params.sort);
  const pageRaw = getSingleParam(params.page);

  const validSorts: ProductSortOption[] = [
    "newest",
    "popular",
    "price_asc",
    "price_desc",
  ];
  const sort: ProductSortOption = validSorts.includes(
    sortRaw as ProductSortOption
  )
    ? (sortRaw as ProductSortOption)
    : "newest";

  const page = pageRaw ? Math.max(1, Number.parseInt(pageRaw, 10) || 1) : 1;
  const minPrice = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;

  const [categories, brands, filterOptions, productsResult] = await Promise.all(
    [
      getActiveCategories(),
      getActiveBrands(),
      getAvailableFilterOptions(),
      getProducts({
        categorySlug,
        brandSlug,
        q,
        minPrice,
        maxPrice,
        size,
        color,
        inStockOnly,
        sort,
        page,
        pageSize: 12,
      }),
    ]
  );

  function buildUrl(overrides: Record<string, string | null>) {
    const sp = new URLSearchParams();
    if (categorySlug) sp.set("category", categorySlug);
    if (brandSlug) sp.set("brand", brandSlug);
    if (q) sp.set("q", q);
    if (minPriceRaw) sp.set("minPrice", minPriceRaw);
    if (maxPriceRaw) sp.set("maxPrice", maxPriceRaw);
    if (size) sp.set("size", size);
    if (color) sp.set("color", color);
    if (inStockOnly) sp.set("inStock", "1");
    sp.set("sort", sort);

    for (const [key, val] of Object.entries(overrides)) {
      if (val === null) sp.delete(key);
      else sp.set(key, val);
    }
    return `/shop?${sp.toString()}`;
  }

  const sortOptions: { value: ProductSortOption; label: string }[] = [
    { value: "newest", label: dict.shop.sortNewest },
    { value: "popular", label: dict.shop.sortPopular },
    { value: "price_asc", label: dict.shop.sortPriceAsc },
    { value: "price_desc", label: dict.shop.sortPriceDesc },
  ];

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 border-b border-border pb-6">
          <h1 className="text-3xl font-black tracking-tight text-charcoal sm:text-4xl">
            {dict.shop.title}
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            {dict.shop.subtitle}
          </p>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Filters Sidebar / Mobile Drawer */}
          <ShopFilters
            locale={locale}
            dict={dict.shop}
            categories={categories}
            brands={brands}
            sizes={filterOptions.sizes}
            colors={filterOptions.colors}
          />

          {/* Main Content */}
          <div className="flex-1">
            {/* Sort & Count Bar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface/60 px-4 py-3">
              <p className="text-sm font-semibold text-charcoal">
                {productsResult.totalCount} {dict.shop.resultsCount}
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="me-1 text-xs font-bold text-muted">
                  {dict.shop.sortBy}:
                </span>
                {sortOptions.map((opt) => (
                  <Link
                    key={opt.value}
                    href={buildUrl({ sort: opt.value, page: null })}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      sort === opt.value
                        ? "bg-charcoal text-white"
                        : "bg-white text-charcoal hover:bg-surface border border-border"
                    }`}
                  >
                    {opt.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Product Grid or Empty State */}
            {productsResult.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-20 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-charcoal/5 text-charcoal">
                  <PackageSearch className="h-7 w-7" />
                </div>
                <h2 className="text-lg font-bold text-charcoal">
                  {dict.shop.noProductsTitle}
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-muted">
                  {dict.shop.noProductsSub}
                </p>
                <Link
                  href="/shop"
                  className="mt-6 inline-flex h-10 items-center rounded-xl bg-charcoal px-5 text-sm font-bold text-white hover:bg-charcoal-soft"
                >
                  {dict.shop.clearFilters}
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
                  {productsResult.items.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      locale={locale}
                      dict={dict.product}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {productsResult.totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    {Array.from(
                      { length: productsResult.totalPages },
                      (_, i) => i + 1
                    ).map((p) => (
                      <Link
                        key={p}
                        href={buildUrl({ page: String(p) })}
                        className={`inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-bold transition-colors ${
                          p === productsResult.page
                            ? "bg-charcoal text-lime"
                            : "border border-border bg-white text-charcoal hover:bg-surface"
                        }`}
                      >
                        {p}
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}