"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { getI18n } from "@/lib/i18n/server";

const couponInputSchema = z.object({
  code: z.string().trim().min(2).max(50),
  subtotal: z.number().nonnegative(),
});

export async function validateCouponAction(
  code: string,
  subtotal: number
): Promise<{
  valid: boolean;
  code?: string;
  discountAmount?: number;
  error?: string;
}> {
  const { locale } = await getI18n();
  const parsed = couponInputSchema.safeParse({ code, subtotal });

  if (!parsed.success) {
    return {
      valid: false,
      error:
        locale === "ar"
          ? "يرجى إدخال كود خصم صحيح."
          : "Please enter a valid coupon code.",
    };
  }

  const normalizedCode = parsed.data.code.toUpperCase();
  const admin = createAdminClient();

  const { data: coupon, error } = await admin
    .from("coupons")
    .select("*")
    .eq("code", normalizedCode)
    .maybeSingle();

  if (error || !coupon || !coupon.is_active) {
    return {
      valid: false,
      error:
        locale === "ar"
          ? "كود الخصم غير صحيح أو غير مفعل."
          : "Invalid or inactive coupon code.",
    };
  }

  const now = new Date();
  if (new Date(coupon.starts_at) > now) {
    return {
      valid: false,
      error:
        locale === "ar"
          ? "هذا الكوبون غير ساري بعد."
          : "This coupon is not active yet.",
    };
  }

  if (coupon.expires_at && new Date(coupon.expires_at) <= now) {
    return {
      valid: false,
      error:
        locale === "ar" ? "انتهت صلاحية هذا الكوبون." : "This coupon has expired.",
    };
  }

  if (
    coupon.usage_limit !== null &&
    coupon.usage_count >= coupon.usage_limit
  ) {
    return {
      valid: false,
      error:
        locale === "ar"
          ? "تم استنفاد الحد الأقصى لاستخدام هذا الكوبون."
          : "Coupon usage limit reached.",
    };
  }

  if (parsed.data.subtotal < Number(coupon.min_order_amount)) {
    return {
      valid: false,
      error:
        locale === "ar"
          ? `الحد الأدنى للطلب لاستخدام الكوبون هو ${coupon.min_order_amount} ج.م.`
          : `Minimum order amount for this coupon is ${coupon.min_order_amount} EGP.`,
    };
  }

  let discountAmount = 0;
  if (coupon.discount_type === "percentage") {
    discountAmount =
      Math.round(parsed.data.subtotal * (Number(coupon.discount_value) / 100) * 100) /
      100;
    if (
      coupon.max_discount_amount !== null &&
      discountAmount > Number(coupon.max_discount_amount)
    ) {
      discountAmount = Number(coupon.max_discount_amount);
    }
  } else {
    discountAmount = Math.min(
      Number(coupon.discount_value),
      parsed.data.subtotal
    );
  }

  return {
    valid: true,
    code: normalizedCode,
    discountAmount,
  };
}