"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/auth";
import { getI18n } from "@/lib/i18n/server";
import {
  placeOrderPayloadSchema,
  type PlaceOrderPayload,
} from "@/lib/validations/checkout";

interface OrderRpcResult {
  order_id: string;
  order_number: string;
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  total_amount: number;
  idempotent_hit: boolean;
}

export async function placeOrderAction(payload: PlaceOrderPayload): Promise<{
  success: boolean;
  orderNumber?: string;
  totalAmount?: number;
  error?: string;
}> {
  const { locale, dict } = await getI18n();
  const parsed = placeOrderPayloadSchema.safeParse(payload);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        (locale === "ar"
          ? "يرجى التأكد من صحة بيانات الشحن."
          : "Please check your shipping details."),
    };
  }

  const data = parsed.data;
  const user = await getCurrentUser();
  const admin = createAdminClient();

  const { data: rpcData, error } = await admin.rpc("create_order_atomic", {
    p_user_id: (user?.id ?? null) as unknown as string,
    p_items: data.items,
    p_shipping_name: data.shippingName,
    p_shipping_phone: data.shippingPhone,
    p_shipping_email: data.shippingEmail ?? "",
    p_shipping_country: "EG",
    p_shipping_governorate: data.shippingGovernorate,
    p_shipping_city: data.shippingCity,
    p_shipping_address: data.shippingAddress,
    p_notes: data.notes ?? "",
    p_coupon_code: data.couponCode ?? "",
    p_payment_method: "cod",
    p_idempotency_key: data.idempotencyKey,
  });

  if (error || !rpcData) {
    return {
      success: false,
      error: error?.message ?? dict.common.errorGeneric,
    };
  }

  const result = rpcData as unknown as OrderRpcResult;

  revalidatePath("/shop");
  revalidatePath("/account/orders");
  revalidatePath("/admin");

  return {
    success: true,
    orderNumber: result.order_number,
    totalAmount: Number(result.total_amount),
  };
}