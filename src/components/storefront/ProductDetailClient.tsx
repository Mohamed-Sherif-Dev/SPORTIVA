"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, Dumbbell, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { formatPrice, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { ProductDetail } from "@/services/catalog";
import { useCartStore } from "@/store/cartStore";
import { toggleWishlistAction } from "@/actions/account";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface ProductDetailClientProps {
  product: ProductDetail;
  locale: Locale;
  dict: Dictionary["product"];
  initialWishlisted?: boolean;
}

export function ProductDetailClient({
  product,
  locale,
  dict,
  initialWishlisted = false,
}: ProductDetailClientProps) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);

  const name = locale === "ar" ? product.name_ar : product.name_en;
  const shortDesc =
    locale === "ar"
      ? product.short_description_ar
      : product.short_description_en;

  const firstAvailableVariant =
    product.variants.find((v) => v.available_stock > 0) ??
    product.variants[0] ??
    null;

  const [selectedSize, setSelectedSize] = useState<string | null>(
    firstAvailableVariant?.size ?? null
  );
  const [selectedColor, setSelectedColor] = useState<string | null>(
    firstAvailableVariant?.color_name_en ?? null
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [isWishPending, startWishTransition] = useTransition();

  const sizes = useMemo(
    () =>
      Array.from(
        new Set(
          product.variants
            .map((v) => v.size)
            .filter((s): s is string => Boolean(s))
        )
      ),
    [product.variants]
  );

  const colors = useMemo(() => {
    const map = new Map<
      string,
      { en: string; ar: string; hex: string | null }
    >();
    for (const v of product.variants) {
      if (v.color_name_en && !map.has(v.color_name_en)) {
        map.set(v.color_name_en, {
          en: v.color_name_en,
          ar: v.color_name_ar ?? v.color_name_en,
          hex: v.color_hex,
        });
      }
    }
    return Array.from(map.values());
  }, [product.variants]);

  const selectedVariant = useMemo(() => {
    return (
      product.variants.find((v) => {
        const sizeMatches = sizes.length === 0 || v.size === selectedSize;
        const colorMatches =
          colors.length === 0 || v.color_name_en === selectedColor;
        return sizeMatches && colorMatches;
      }) ?? null
    );
  }, [product.variants, sizes.length, colors.length, selectedSize, selectedColor]);

  const availableStock = selectedVariant?.available_stock ?? 0;
  const isAvailable = Boolean(selectedVariant && availableStock > 0);
  const isLowStock =
    isAvailable &&
    selectedVariant !== null &&
    availableStock <= selectedVariant.low_stock_threshold;

  const unitPrice =
    selectedVariant?.price_override ??
    product.discount_price ??
    product.base_price;

  const hasDiscount =
    selectedVariant?.price_override === null &&
    product.discount_price !== null &&
    product.discount_price < product.base_price;

  const activeImage = product.images[activeImageIdx] ?? product.images[0] ?? null;

  function handleAddToCart() {
    if (!selectedVariant || availableStock <= 0) return;

    addItem(
      {
        variantId: selectedVariant.id,
        productId: product.id,
        slug: product.slug,
        nameAr: product.name_ar,
        nameEn: product.name_en,
        imageUrl: activeImage?.url ?? null,
        size: selectedVariant.size,
        colorNameAr: selectedVariant.color_name_ar,
        colorNameEn: selectedVariant.color_name_en,
        unitPrice,
        maxStock: availableStock,
      },
      quantity
    );

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  }

  function handleToggleWishlist() {
    startWishTransition(async () => {
      const res = await toggleWishlistAction(product.id);
      if (res.error === "AUTH_REQUIRED") {
        router.push(`/login?next=/products/${product.slug}`);
        return;
      }
      if (res.success && res.wishlisted !== undefined) {
        setWishlisted(res.wishlisted);
      }
    });
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
      {/* Gallery */}
      <div className="space-y-4">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border bg-surface">
          {activeImage ? (
            <Image
              src={activeImage.url}
              alt={
                (locale === "ar" ? activeImage.alt_ar : activeImage.alt_en) ??
                name
              }
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-charcoal/5 text-charcoal/40">
                <Dumbbell className="h-10 w-10" />
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-muted">
                SPORTIVA
              </span>
            </div>
          )}
        </div>

        {product.images.length > 1 && (
          <div className="grid grid-cols-4 gap-3">
            {product.images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`relative aspect-square overflow-hidden rounded-xl border-2 transition-colors cursor-pointer ${
                  idx === activeImageIdx
                    ? "border-charcoal"
                    : "border-transparent hover:border-border"
                }`}
              >
                <Image
                  src={img.url}
                  alt={name}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Info & Purchase Controls */}
      <div className="space-y-6">
        <div className="space-y-2 border-b border-border pb-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
            <span>{product.brand?.name ?? "SPORTIVA"}</span>
            {product.category && (
              <>
                <span>•</span>
                <span>
                  {locale === "ar"
                    ? product.category.name_ar
                    : product.category.name_en}
                </span>
              </>
            )}
          </div>

          <h1 className="text-2xl font-black tracking-tight text-charcoal sm:text-3xl">
            {name}
          </h1>

          {shortDesc && <p className="text-sm text-muted">{shortDesc}</p>}

          <div className="flex flex-wrap items-baseline gap-3 pt-2">
            <span className="text-2xl font-black text-charcoal">
              {formatPrice(unitPrice, locale)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-base text-muted line-through">
                  {formatPrice(product.base_price, locale)}
                </span>
                <Badge variant="lime">{dict.saleBadge}</Badge>
              </>
            )}
          </div>
        </div>

        {/* Size Selector */}
        {sizes.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-charcoal">{dict.selectSize}</p>
            <div className="flex flex-wrap gap-2">
              {sizes.map((sz) => {
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setSelectedSize(sz);
                      setQuantity(1);
                    }}
                    className={`min-w-12 rounded-xl border px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? "border-charcoal bg-charcoal text-lime"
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

        {/* Color Selector */}
        {colors.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-sm font-bold text-charcoal">
              {dict.selectColor}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {colors.map((c) => {
                const active = selectedColor === c.en;
                return (
                  <button
                    key={c.en}
                    type="button"
                    onClick={() => {
                      setSelectedColor(c.en);
                      setQuantity(1);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      active
                        ? "border-charcoal bg-surface text-charcoal ring-2 ring-charcoal/15"
                        : "border-border bg-white text-charcoal hover:bg-surface"
                    }`}
                  >
                    {c.hex && (
                      <span
                        className="h-4 w-4 rounded-full border border-black/20"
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

        {/* Stock Status */}
        <div>
          {!isAvailable ? (
            <Badge variant="danger">{dict.outOfStock}</Badge>
          ) : isLowStock ? (
            <Badge variant="warning">
              {dict.lowStock} ({availableStock})
            </Badge>
          ) : (
            <Badge variant="success">{dict.inStock}</Badge>
          )}
        </div>

        {/* Quantity, Add to Cart & Wishlist */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex h-12 items-center rounded-xl border border-border bg-white px-2">
            <button
              type="button"
              disabled={!isAvailable || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-charcoal hover:bg-surface disabled:opacity-40 cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-sm font-bold text-charcoal">
              {quantity}
            </span>
            <button
              type="button"
              disabled={!isAvailable || quantity >= availableStock}
              onClick={() =>
                setQuantity((q) => Math.min(availableStock, q + 1))
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-charcoal hover:bg-surface disabled:opacity-40 cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <Button
            type="button"
            variant="accent"
            size="lg"
            fullWidth
            disabled={!isAvailable}
            onClick={handleAddToCart}
          >
            {justAdded ? (
              <>
                <Check className="h-5 w-5" />
                <span>{dict.addedToCart}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-5 w-5" />
                <span>{isAvailable ? dict.addToCart : dict.outOfStock}</span>
              </>
            )}
          </Button>

          <Button
            type="button"
            variant={wishlisted ? "primary" : "outline"}
            size="lg"
            disabled={isWishPending}
            onClick={handleToggleWishlist}
            aria-label={
              wishlisted ? dict.removeFromWishlist : dict.addToWishlist
            }
            title={wishlisted ? dict.removeFromWishlist : dict.addToWishlist}
          >
            <Heart
              className={`h-5 w-5 ${wishlisted ? "fill-lime text-lime" : ""}`}
            />
          </Button>
        </div>

        {selectedVariant && (
          <p className="text-xs text-muted">SKU: {selectedVariant.sku}</p>
        )}
      </div>
    </div>
  );
}