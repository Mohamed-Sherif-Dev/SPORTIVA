"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertAdminAction } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

type OrderStatus = Database["public"]["Enums"]["order_status"];

const VALID_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "processing", "cancelled"],
  confirmed: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

const productSchema = z.object({
  categoryId: z.string().uuid(),
  brandId: z.string().uuid().optional().nullable(),
  slug: z.string().trim().min(2).max(120),
  nameAr: z.string().trim().min(2).max(150),
  nameEn: z.string().trim().min(2).max(150),
  shortDescriptionAr: z.string().trim().max(300).optional(),
  shortDescriptionEn: z.string().trim().max(300).optional(),
  descriptionAr: z.string().trim().max(3000).optional(),
  descriptionEn: z.string().trim().max(3000).optional(),
  basePrice: z.number().nonnegative(),
  discountPrice: z.number().nonnegative().nullable().optional(),
  isFeatured: z.boolean().optional(),
});

const variantSchema = z.object({
  productId: z.string().uuid(),
  sku: z.string().trim().min(2).max(60),
  size: z.string().trim().max(40).optional(),
  colorNameAr: z.string().trim().max(40).optional(),
  colorNameEn: z.string().trim().max(40).optional(),
  colorHex: z.string().trim().max(20).optional(),
  quantity: z.number().int().min(0),
});

const categorySchema = z.object({
  slug: z.string().trim().min(2).max(100),
  nameAr: z.string().trim().min(2).max(100),
  nameEn: z.string().trim().min(2).max(100),
  descriptionAr: z.string().trim().max(300).optional(),
  descriptionEn: z.string().trim().max(300).optional(),
  displayOrder: z.number().int().min(0).optional(),
});

const couponSchema = z.object({
  code: z.string().trim().min(2).max(40),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.number().positive(),
  minOrderAmount: z.number().nonnegative().optional(),
  maxDiscountAmount: z.number().positive().nullable().optional(),
  usageLimit: z.number().int().positive().nullable().optional(),
  expiresAt: z.string().optional().nullable(),
});

export async function createProductAction(
  input: z.infer<typeof productSchema>
): Promise<{ success: boolean; productId?: string; error?: string }> {
  await assertAdminAction();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const d = parsed.data;
  if (
    d.discountPrice !== null &&
    d.discountPrice !== undefined &&
    d.discountPrice >= d.basePrice
  ) {
    return {
      success: false,
      error: "Discount price must be strictly less than base price.",
    };
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("products")
    .insert({
      category_id: d.categoryId,
      brand_id: d.brandId ?? null,
      slug: d.slug.toLowerCase(),
      name_ar: d.nameAr,
      name_en: d.nameEn,
      short_description_ar: d.shortDescriptionAr || null,
      short_description_en: d.shortDescriptionEn || null,
      description_ar: d.descriptionAr || null,
      description_en: d.descriptionEn || null,
      base_price: d.basePrice,
      discount_price: d.discountPrice ?? null,
      is_featured: Boolean(d.isFeatured),
      is_active: true,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "Failed to create product." };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { success: true, productId: data.id };
}

export async function toggleProductActiveAction(
  productId: string,
  nextActive: boolean
): Promise<{ success: boolean; error?: string }> {
  await assertAdminAction();
  const admin = createAdminClient();
  const { error } = await admin
    .from("products")
    .update({ is_active: nextActive })
    .eq("id", productId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function createVariantAction(
  input: z.infer<typeof variantSchema>
): Promise<{ success: boolean; error?: string }> {
  await assertAdminAction();
  const parsed = variantSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const d = parsed.data;
  const admin = createAdminClient();

  const { data: variant, error: varErr } = await admin
    .from("product_variants")
    .insert({
      product_id: d.productId,
      sku: d.sku.toUpperCase(),
      size: d.size || null,
      color_name_ar: d.colorNameAr || null,
      color_name_en: d.colorNameEn || null,
      color_hex: d.colorHex || null,
      is_active: true,
    })
    .select("id")
    .single();

  if (varErr || !variant) {
    return { success: false, error: varErr?.message ?? "Failed to create variant." };
  }

  const { error: invErr } = await admin.from("inventory").insert({
    variant_id: variant.id,
    quantity: d.quantity,
  });

  if (invErr) return { success: false, error: invErr.message };

  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function updateInventoryAction(
  variantId: string,
  quantity: number
): Promise<{ success: boolean; error?: string }> {
  await assertAdminAction();
  if (!Number.isInteger(quantity) || quantity < 0) {
    return { success: false, error: "Quantity must be a non-negative integer." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("inventory")
    .update({ quantity })
    .eq("variant_id", variantId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/shop");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  return { success: true };
}

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export async function uploadProductImageAction(
  formData: FormData
): Promise<{ success: boolean; url?: string; error?: string }> {
  await assertAdminAction();

  const productId = formData.get("productId");
  const file = formData.get("file");

  if (typeof productId !== "string" || !(file instanceof File)) {
    return { success: false, error: "Invalid upload payload." };
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      success: false,
      error: "Only JPEG, PNG, WebP, or AVIF images are allowed.",
    };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return { success: false, error: "Image must be 5MB or smaller." };
  }

  const ext = file.name.split(".").pop() ?? "jpg";
  const storagePath = `${productId}/${crypto.randomUUID()}.${ext}`;
  const admin = createAdminClient();

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadErr } = await admin.storage
    .from("products")
    .upload(storagePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadErr) return { success: false, error: uploadErr.message };

  const {
    data: { publicUrl },
  } = admin.storage.from("products").getPublicUrl(storagePath);

  const { count } = await admin
    .from("product_images")
    .select("id", { count: "exact", head: true })
    .eq("product_id", productId);

  const isFirst = (count ?? 0) === 0;

  const { error: insertErr } = await admin.from("product_images").insert({
    product_id: productId,
    storage_path: storagePath,
    url: publicUrl,
    display_order: count ?? 0,
    is_primary: isFirst,
  });

  if (insertErr) return { success: false, error: insertErr.message };

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { success: true, url: publicUrl };
}

export async function deleteProductImageAction(
  imageId: string,
  storagePath: string
): Promise<{ success: boolean; error?: string }> {
  await assertAdminAction();
  const admin = createAdminClient();

  await admin.storage.from("products").remove([storagePath]);
  const { error } = await admin
    .from("product_images")
    .delete()
    .eq("id", imageId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function createCategoryAction(
  input: z.infer<typeof categorySchema>
): Promise<{ success: boolean; error?: string }> {
  await assertAdminAction();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const d = parsed.data;
  const admin = createAdminClient();
  const { error } = await admin.from("categories").insert({
    slug: d.slug.toLowerCase(),
    name_ar: d.nameAr,
    name_en: d.nameEn,
    description_ar: d.descriptionAr || null,
    description_en: d.descriptionEn || null,
    display_order: d.displayOrder ?? 0,
    is_active: true,
  });

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function deleteCategoryAction(
  categoryId: string
): Promise<{ success: boolean; error?: string }> {
  await assertAdminAction();
  const admin = createAdminClient();

  const { count } = await admin
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", categoryId);

  if ((count ?? 0) > 0) {
    return {
      success: false,
      error: "Cannot delete category that still has products.",
    };
  }

  const { error } = await admin
    .from("categories")
    .delete()
    .eq("id", categoryId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus
): Promise<{ success: boolean; error?: string }> {
  await assertAdminAction();
  const admin = createAdminClient();

  const { data: order, error: fetchErr } = await admin
    .from("orders")
    .select("id, status")
    .eq("id", orderId)
    .single();

  if (fetchErr || !order) {
    return { success: false, error: "Order not found." };
  }

  const allowed = VALID_ORDER_TRANSITIONS[order.status] ?? [];
  if (!allowed.includes(nextStatus)) {
    return {
      success: false,
      error: `Cannot transition order from ${order.status} to ${nextStatus}.`,
    };
  }

  // If cancelling an active order, restore inventory quantities
  if (nextStatus === "cancelled") {
    const { data: items } = await admin
      .from("order_items")
      .select("variant_id, quantity")
      .eq("order_id", orderId);

    for (const item of items ?? []) {
      const { data: inv } = await admin
        .from("inventory")
        .select("quantity")
        .eq("variant_id", item.variant_id)
        .maybeSingle();

      if (inv) {
        await admin
          .from("inventory")
          .update({ quantity: inv.quantity + item.quantity })
          .eq("variant_id", item.variant_id);
      }
    }
  }

  const { error: updateErr } = await admin
    .from("orders")
    .update({ status: nextStatus })
    .eq("id", orderId);

  if (updateErr) return { success: false, error: updateErr.message };

  if (nextStatus === "delivered") {
    await admin
      .from("payments")
      .update({ status: "paid" })
      .eq("order_id", orderId);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/account/orders");
  return { success: true };
}

export async function createCouponAction(
  input: z.infer<typeof couponSchema>
): Promise<{ success: boolean; error?: string }> {
  await assertAdminAction();
  const parsed = couponSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const d = parsed.data;
  const admin = createAdminClient();
  const { error } = await admin.from("coupons").insert({
    code: d.code.toUpperCase(),
    discount_type: d.discountType,
    discount_value: d.discountValue,
    min_order_amount: d.minOrderAmount ?? 0,
    max_discount_amount: d.maxDiscountAmount ?? null,
    usage_limit: d.usageLimit ?? null,
    expires_at: d.expiresAt || null,
    is_active: true,
  });

  if (error) return { success: false, error: error.message };

  revalidatePath("/admin/coupons");
  return { success: true };
}

export async function toggleCouponActiveAction(
  couponId: string,
  nextActive: boolean
): Promise<{ success: boolean; error?: string }> {
  await assertAdminAction();
  const admin = createAdminClient();
  const { error } = await admin
    .from("coupons")
    .update({ is_active: nextActive })
    .eq("id", couponId);

  if (error) return { success: false, error: error.message };

  revalidatePath("/admin/coupons");
  return { success: true };
}