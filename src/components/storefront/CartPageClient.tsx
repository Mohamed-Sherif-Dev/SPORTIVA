"use client";

import {
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
} from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Dumbbell,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { formatPrice, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { useCartStore } from "@/store/cartStore";
import { validateCouponAction } from "@/actions/cart";
import { Button } from "@/components/ui/Button";

const emptySubscribe = () => () => {};

interface CartPageClientProps {
  locale: Locale;
  dict: Dictionary["cart"];
}

export function CartPageClient({ locale, dict }: CartPageClientProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const subtotal = useCartStore((state) => state.getSubtotal());

  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  if (!mounted) {
    return (
      <div className="py-20 text-center text-sm text-muted">
        {locale === "ar" ? "جاري تحميل السلة..." : "Loading cart..."}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-charcoal/5 text-charcoal">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-black text-charcoal">{dict.emptyTitle}</h2>
        <p className="mt-2 max-w-md text-sm text-muted">{dict.emptySub}</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-charcoal px-6 text-sm font-bold text-white hover:bg-charcoal-soft"
        >
          <span>{dict.continueShopping}</span>
          <ArrowIcon className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const qualifiesFreeShipping = afterDiscount >= 2000;
  const checkoutHref = appliedCoupon
    ? `/checkout?coupon=${encodeURIComponent(appliedCoupon.code)}`
    : "/checkout";

  function handleApplyCoupon(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCouponError(null);

    startTransition(async () => {
      const result = await validateCouponAction(couponInput, subtotal);
      if (result.valid && result.code && result.discountAmount !== undefined) {
        setAppliedCoupon({
          code: result.code,
          discount: result.discountAmount,
        });
        setCouponInput("");
      } else {
        setAppliedCoupon(null);
        setCouponError(result.error ?? null);
      }
    });
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Items List */}
      <div className="space-y-4 lg:col-span-2">
        {items.map((item) => {
          const itemName = locale === "ar" ? item.nameAr : item.nameEn;
          const colorName =
            locale === "ar" ? item.colorNameAr : item.colorNameEn;
          const variantLabel = [item.size, colorName]
            .filter(Boolean)
            .join(" / ");

          return (
            <div
              key={item.variantId}
              className="flex gap-4 rounded-2xl border border-border bg-white p-4 sm:items-center"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-surface"
              >
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={itemName}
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

              <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="text-sm font-bold text-charcoal hover:underline sm:text-base"
                  >
                    {itemName}
                  </Link>
                  {variantLabel && (
                    <p className="text-xs text-muted">{variantLabel}</p>
                  )}
                  <p className="text-sm font-black text-charcoal">
                    {formatPrice(item.unitPrice, locale)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="inline-flex h-9 items-center rounded-xl border border-border bg-surface/50 px-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.variantId, item.quantity - 1)
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.maxStock}
                      onClick={() =>
                        updateQuantity(item.variantId, item.quantity + 1)
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white disabled:opacity-40 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.variantId)}
                    aria-label={dict.remove}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Summary */}
      <div className="h-fit rounded-2xl border border-border bg-surface/60 p-6 space-y-5">
        <h2 className="text-lg font-black text-charcoal">{dict.title}</h2>

        {/* Coupon Form */}
        <form onSubmit={handleApplyCoupon} className="space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder={dict.couponPlaceholder}
                className="h-10 w-full rounded-xl border border-border bg-white ps-9 pe-3 text-sm uppercase focus:border-charcoal focus:outline-none"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isPending}
              className="h-10 px-4"
            >
              {dict.applyCoupon}
            </Button>
          </div>
          {couponError && (
            <p className="text-xs font-medium text-red-600">{couponError}</p>
          )}
          {appliedCoupon && (
            <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <span>{appliedCoupon.code}</span>
              <button
                type="button"
                onClick={() => setAppliedCoupon(null)}
                className="underline cursor-pointer"
              >
                {dict.remove}
              </button>
            </div>
          )}
        </form>

        <div className="space-y-2.5 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">{dict.subtotal}</span>
            <span className="font-bold text-charcoal">
              {formatPrice(subtotal, locale)}
            </span>
          </div>

          {discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>{dict.discount}</span>
              <span className="font-bold">
                -{formatPrice(discount, locale)}
              </span>
            </div>
          )}

          <div className="flex justify-between">
            <span className="text-muted">{dict.shipping}</span>
            <span className="font-semibold text-charcoal">
              {qualifiesFreeShipping
                ? dict.shippingFree
                : dict.shippingCalculated}
            </span>
          </div>

          <div className="flex justify-between border-t border-border pt-3 text-base font-black text-charcoal">
            <span>{dict.total}</span>
            <span>{formatPrice(afterDiscount, locale)}</span>
          </div>
        </div>

        <Link
          href={checkoutHref}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-lime text-sm font-bold text-charcoal transition-colors hover:bg-lime-hover"
        >
          <span>{dict.checkout}</span>
          <ArrowIcon className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}