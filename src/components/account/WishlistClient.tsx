"use client";

import { useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { Dumbbell, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { formatPrice, type Locale } from "@/lib/i18n/config";
import { toggleWishlistAction } from "@/actions/account";
import { useCartStore } from "@/store/cartStore";
import { Button } from "@/components/ui/Button";

export interface WishlistProductItem {
  productId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  price: number;
  imageUrl: string | null;
  defaultVariant: {
    id: string;
    size: string | null;
    colorNameAr: string | null;
    colorNameEn: string | null;
    maxStock: number;
  } | null;
}

interface WishlistClientProps {
  locale: Locale;
  items: WishlistProductItem[];
}

export function WishlistClient({ locale, items }: WishlistClientProps) {
  const [isPending, startTransition] = useTransition();
  const addItem = useCartStore((state) => state.addItem);

  function handleMoveToCart(item: WishlistProductItem) {
    if (!item.defaultVariant || item.defaultVariant.maxStock <= 0) return;

    addItem(
      {
        variantId: item.defaultVariant.id,
        productId: item.productId,
        slug: item.slug,
        nameAr: item.nameAr,
        nameEn: item.nameEn,
        imageUrl: item.imageUrl,
        size: item.defaultVariant.size,
        colorNameAr: item.defaultVariant.colorNameAr,
        colorNameEn: item.defaultVariant.colorNameEn,
        unitPrice: item.price,
        maxStock: item.defaultVariant.maxStock,
      },
      1
    );

    startTransition(async () => {
      await toggleWishlistAction(item.productId);
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-charcoal">
        {locale === "ar" ? "قائمة المفضلة" : "My Wishlist"}
      </h1>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-16 text-center">
          <Heart className="mb-3 h-10 w-10 text-muted" />
          <p className="text-sm font-semibold text-muted">
            {locale === "ar"
              ? "لا توجد منتجات في المفضلة بعد."
              : "Your wishlist is currently empty."}
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-flex h-10 items-center rounded-xl bg-charcoal px-5 text-sm font-bold text-white"
          >
            {locale === "ar" ? "استكشف المنتجات" : "Explore Products"}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map((item) => {
            const name = locale === "ar" ? item.nameAr : item.nameEn;
            const canAdd = Boolean(
              item.defaultVariant && item.defaultVariant.maxStock > 0
            );

            return (
              <div
                key={item.productId}
                className="flex gap-4 rounded-2xl border border-border bg-white p-4"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-surface"
                >
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-charcoal/30">
                      <Dumbbell className="h-6 w-6" />
                    </div>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <Link
                      href={`/products/${item.slug}`}
                      className="text-sm font-bold text-charcoal hover:underline"
                    >
                      {name}
                    </Link>
                    <p className="mt-1 text-sm font-black text-charcoal">
                      {formatPrice(item.price, locale)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <Button
                      type="button"
                      variant="accent"
                      size="sm"
                      disabled={!canAdd || isPending}
                      onClick={() => handleMoveToCart(item)}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>
                        {canAdd
                          ? locale === "ar"
                            ? "نقل للسلة"
                            : "Move to Cart"
                          : locale === "ar"
                            ? "غير متوفر"
                            : "Out of Stock"}
                      </span>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          await toggleWishlistAction(item.productId);
                        })
                      }
                      className="text-red-600 hover:bg-red-50"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}