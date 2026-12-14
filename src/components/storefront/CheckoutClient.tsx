"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, CheckCircle2, CreditCard, Lock, ShoppingBag } from "lucide-react";
import { formatPrice, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
  checkoutFormSchema,
  EGYPT_GOVERNORATES,
  type CheckoutFormValues,
} from "@/lib/validations/checkout";
import { useCartStore } from "@/store/cartStore";
import { validateCouponAction } from "@/actions/cart";
import { placeOrderAction } from "@/actions/checkout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const emptySubscribe = () => () => {};

interface CheckoutClientProps {
  locale: Locale;
  dict: Dictionary["checkout"];
  cartDict: Dictionary["cart"];
  initialValues?: Partial<CheckoutFormValues>;
}

export function CheckoutClient({
  locale,
  dict,
  cartDict,
  initialValues,
}: CheckoutClientProps) {
  const searchParams = useSearchParams();
  const couponParam = searchParams.get("coupon");

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(
    couponParam
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalAmount: number;
  } | null>(null);

  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const subtotal = useCartStore((state) => state.getSubtotal());

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      shippingName: initialValues?.shippingName ?? "",
      shippingPhone: initialValues?.shippingPhone ?? "",
      shippingEmail: initialValues?.shippingEmail ?? "",
      shippingGovernorate: initialValues?.shippingGovernorate ?? "Cairo",
      shippingCity: initialValues?.shippingCity ?? "",
      shippingAddress: initialValues?.shippingAddress ?? "",
      notes: "",
    },
  });

  const selectedGov = useWatch({
    control,
    name: "shippingGovernorate",
  });

  useEffect(() => {
    if (!mounted || !couponParam || subtotal <= 0) return;
    let cancelled = false;
    validateCouponAction(couponParam, subtotal).then((res) => {
      if (cancelled) return;
      if (res.valid && res.code && res.discountAmount !== undefined) {
        setAppliedCouponCode(res.code);
        setCouponDiscount(res.discountAmount);
      } else {
        setAppliedCouponCode(null);
        setCouponDiscount(0);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [mounted, couponParam, subtotal]);

  if (!mounted) {
    return (
      <div className="py-20 text-center text-sm text-muted">
        {locale === "ar" ? "جاري التحميل..." : "Loading..."}
      </div>
    );
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-white p-8 text-center shadow-sm space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h2 className="text-2xl font-black text-charcoal">
          {dict.successTitle}
        </h2>
        <p className="text-sm text-muted">{dict.successSub}</p>
        <div className="rounded-xl bg-surface p-4 text-sm space-y-1">
          <p className="text-muted">{dict.orderNumber}</p>
          <p className="text-lg font-black text-charcoal">
            {confirmedOrder.orderNumber}
          </p>
          <p className="font-bold text-charcoal">
            {formatPrice(confirmedOrder.totalAmount, locale)}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/shop"
            className="inline-flex h-11 items-center rounded-xl bg-charcoal px-6 text-sm font-bold text-white hover:bg-charcoal-soft"
          >
            {cartDict.continueShopping}
          </Link>
          <Link
            href="/account/orders"
            className="inline-flex h-11 items-center rounded-xl border border-border bg-white px-6 text-sm font-bold text-charcoal hover:bg-surface"
          >
            {locale === "ar" ? "متابعة طلباتي" : "View My Orders"}
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-20 text-center">
        <ShoppingBag className="mb-4 h-10 w-10 text-muted" />
        <h2 className="text-xl font-black text-charcoal">
          {cartDict.emptyTitle}
        </h2>
        <Link
          href="/shop"
          className="mt-5 inline-flex h-11 items-center rounded-xl bg-charcoal px-6 text-sm font-bold text-white"
        >
          {cartDict.continueShopping}
        </Link>
      </div>
    );
  }

  const afterDiscount = Math.max(0, subtotal - couponDiscount);
  const estimatedShipping =
    afterDiscount >= 2000
      ? 0
      : selectedGov === "Cairo" || selectedGov === "Giza"
        ? 75
        : 100;
  const estimatedTotal = afterDiscount + estimatedShipping;

  async function onSubmit(values: CheckoutFormValues) {
    setServerError(null);

    const result = await placeOrderAction({
      ...values,
      items: items.map((i) => ({
        variant_id: i.variantId,
        quantity: i.quantity,
      })),
      couponCode: appliedCouponCode,
      idempotencyKey,
    });

    if (!result.success || !result.orderNumber) {
      setServerError(
        result.error ??
          (locale === "ar"
            ? "تعذر إتمام الطلب، يرجى المحاولة مرة أخرى."
            : "Could not complete order. Please try again.")
      );
      return;
    }

    clearCart();
    setConfirmedOrder({
      orderNumber: result.orderNumber,
      totalAmount: result.totalAmount ?? estimatedTotal,
    });
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid grid-cols-1 gap-8 lg:grid-cols-3"
    >
      {/* Shipping & Payment Form */}
      <div className="space-y-8 lg:col-span-2">
        <div className="rounded-2xl border border-border bg-white p-6 space-y-5">
          <h2 className="text-lg font-black text-charcoal">
            {dict.shippingDetails}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={dict.fullName}
              error={errors.shippingName?.message}
              {...register("shippingName")}
            />
            <Input
              label={dict.phone}
              placeholder="01012345678"
              error={errors.shippingPhone?.message}
              {...register("shippingPhone")}
            />
          </div>

          <Input
            label={dict.emailOptional}
            type="email"
            error={errors.shippingEmail?.message}
            {...register("shippingEmail")}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="shippingGovernorate"
                className="block text-sm font-medium text-charcoal"
              >
                {dict.governorate}
              </label>
              <select
                id="shippingGovernorate"
                className="flex h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-charcoal focus:border-charcoal focus:outline-none"
                {...register("shippingGovernorate")}
              >
                {EGYPT_GOVERNORATES.map((gov) => (
                  <option key={gov.value} value={gov.value}>
                    {locale === "ar" ? gov.ar : gov.en}
                  </option>
                ))}
              </select>
              {errors.shippingGovernorate && (
                <p className="text-xs font-medium text-red-600">
                  {errors.shippingGovernorate.message}
                </p>
              )}
            </div>

            <Input
              label={dict.city}
              error={errors.shippingCity?.message}
              {...register("shippingCity")}
            />
          </div>

          <Input
            label={dict.address}
            error={errors.shippingAddress?.message}
            {...register("shippingAddress")}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="notes"
              className="block text-sm font-medium text-charcoal"
            >
              {dict.notes}
            </label>
            <textarea
              id="notes"
              rows={3}
              className="w-full rounded-xl border border-border bg-white p-3.5 text-sm text-charcoal placeholder:text-muted focus:border-charcoal focus:outline-none"
              {...register("notes")}
            />
          </div>
        </div>

        {/* Payment Method */}
        <div className="rounded-2xl border border-border bg-white p-6 space-y-4">
          <h2 className="text-lg font-black text-charcoal">
            {dict.paymentMethod}
          </h2>

          <div className="rounded-xl border-2 border-charcoal bg-surface/60 p-4 flex items-start gap-3">
            <Banknote className="mt-0.5 h-5 w-5 text-charcoal shrink-0" />
            <div>
              <p className="text-sm font-bold text-charcoal">{dict.codTitle}</p>
              <p className="mt-0.5 text-xs text-muted">{dict.codDesc}</p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface/30 p-4 flex items-center justify-between opacity-60">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-muted" />
              <span className="text-sm font-semibold text-muted">
                {dict.onlineSoon}
              </span>
            </div>
            <Lock className="h-4 w-4 text-muted" />
          </div>
        </div>

        {serverError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {serverError}
          </div>
        )}
      </div>

      {/* Order Summary */}
      <div className="h-fit rounded-2xl border border-border bg-surface/60 p-6 space-y-5">
        <h2 className="text-lg font-black text-charcoal">
          {dict.orderSummary}
        </h2>

        <div className="divide-y divide-border">
          {items.map((item) => (
            <div
              key={item.variantId}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-bold text-charcoal">
                  {locale === "ar" ? item.nameAr : item.nameEn}
                </p>
                <p className="text-xs text-muted">
                  x{item.quantity}
                  {item.size ? ` • ${item.size}` : ""}
                </p>
              </div>
              <span className="font-bold text-charcoal shrink-0">
                {formatPrice(item.unitPrice * item.quantity, locale)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2.5 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">{cartDict.subtotal}</span>
            <span className="font-bold">{formatPrice(subtotal, locale)}</span>
          </div>
          {couponDiscount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>
                {cartDict.discount} ({appliedCouponCode})
              </span>
              <span className="font-bold">
                -{formatPrice(couponDiscount, locale)}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted">{cartDict.shipping}</span>
            <span className="font-bold">
              {estimatedShipping === 0
                ? cartDict.shippingFree
                : formatPrice(estimatedShipping, locale)}
            </span>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-base font-black text-charcoal">
            <span>{cartDict.total}</span>
            <span>{formatPrice(estimatedTotal, locale)}</span>
          </div>
        </div>

        <Button
          type="submit"
          variant="accent"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
        >
          {isSubmitting ? dict.placingOrder : dict.placeOrder}
        </Button>
      </div>
    </form>
  );
}