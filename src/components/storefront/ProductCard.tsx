"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Dumbbell } from "lucide-react";
import { formatPrice, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { ProductListItem } from "@/services/catalog";
import { Badge } from "@/components/ui/Badge";

interface ProductCardProps {
  product: ProductListItem;
  locale: Locale;
  dict: Dictionary["product"];
}

export function ProductCard({ product, locale, dict }: ProductCardProps) {
  const name = locale === "ar" ? product.name_ar : product.name_en;
  const categoryName = product.category
    ? locale === "ar"
      ? product.category.name_ar
      : product.category.name_en
    : null;

  const primaryImage =
    product.images.find((img) => img.is_primary) ?? product.images[0] ?? null;

  const hasDiscount =
    product.discount_price !== null &&
    product.discount_price < product.base_price;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.base_price - product.discount_price!) / product.base_price) *
          100
      )
    : 0;

  const uniqueColors = Array.from(
    new Map(
      product.variants
        .filter((v) => v.color_hex)
        .map((v) => [v.color_hex!, v.color_name_en ?? ""])
    ).entries()
  ).slice(0, 4);

  const isOutOfStock = product.total_stock <= 0;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition-shadow hover:shadow-md"
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-surface"
      >
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={
              (locale === "ar" ? primaryImage.alt_ar : primaryImage.alt_en) ??
              name
            }
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-charcoal/5 text-charcoal/40">
              <Dumbbell className="h-7 w-7" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-muted">
              SPORTIVA
            </span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <Badge variant="lime">-{discountPercent}%</Badge>
          )}
          {isOutOfStock && (
            <Badge variant="dark">{dict.outOfStock}</Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs text-muted">
            <span className="truncate font-medium">
              {product.brand?.name ?? categoryName ?? "SPORTIVA"}
            </span>
            {uniqueColors.length > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                {uniqueColors.map(([hex, label]) => (
                  <span
                    key={hex}
                    title={label}
                    className="h-3 w-3 rounded-full border border-black/15"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            )}
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="line-clamp-2 text-sm font-bold text-charcoal transition-colors group-hover:text-charcoal/80 sm:text-base"
          >
            {name}
          </Link>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-base font-black text-charcoal">
            {formatPrice(product.effective_price, locale)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-muted line-through">
              {formatPrice(product.base_price, locale)}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}