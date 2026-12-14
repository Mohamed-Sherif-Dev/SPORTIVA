"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/auth";
import { EGYPT_PHONE_REGEX } from "@/lib/validations/checkout";

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .regex(EGYPT_PHONE_REGEX, "Invalid Egyptian phone number")
    .optional()
    .or(z.literal("")),
});

const addressSchema = z.object({
  label: z.string().trim().max(40).optional().or(z.literal("")),
  recipientName: z.string().trim().min(3).max(100),
  phone: z.string().trim().regex(EGYPT_PHONE_REGEX, "Invalid Egyptian phone number"),
  governorate: z.string().trim().min(2).max(60),
  city: z.string().trim().min(2).max(80),
  streetAddress: z.string().trim().min(6).max(300),
  isDefault: z.boolean().optional(),
});

const reviewSchema = z.object({
  productId: z.string().uuid(),
  productSlug: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  comment: z.string().trim().min(5).max(1000),
});

export async function updateProfileAction(input: {
  fullName: string;
  phone?: string;
}): Promise<{ success: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
    })
    .eq("id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/account");
  return { success: true };
}

export async function createAddressAction(input: {
  label?: string;
  recipientName: string;
  phone: string;
  governorate: string;
  city: string;
  streetAddress: string;
  isDefault?: boolean;
}): Promise<{ success: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();

  if (parsed.data.isDefault) {
    await supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", user.id)
      .eq("is_default", true);
  }

  const { error } = await supabase.from("addresses").insert({
    user_id: user.id,
    label: parsed.data.label || null,
    recipient_name: parsed.data.recipientName,
    phone: parsed.data.phone,
    country: "EG",
    governorate: parsed.data.governorate,
    city: parsed.data.city,
    street_address: parsed.data.streetAddress,
    is_default: Boolean(parsed.data.isDefault),
  });

  if (error) return { success: false, error: error.message };

  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
  return { success: true };
}

export async function deleteAddressAction(
  addressId: string
): Promise<{ success: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("addresses")
    .delete()
    .eq("id", addressId)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/account/addresses");
  return { success: true };
}

export async function setDefaultAddressAction(
  addressId: string
): Promise<{ success: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Unauthorized" };

  const supabase = await createClient();

  await supabase
    .from("addresses")
    .update({ is_default: false })
    .eq("user_id", user.id)
    .eq("is_default", true);

  const { error } = await supabase
    .from("addresses")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
  return { success: true };
}

export async function toggleWishlistAction(productId: string): Promise<{
  success: boolean;
  wishlisted?: boolean;
  error?: string;
}> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "AUTH_REQUIRED" };

  const supabase = await createClient();

  let { data: wishlist } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!wishlist) {
    const { data: created, error: createErr } = await supabase
      .from("wishlists")
      .insert({ user_id: user.id })
      .select("id")
      .single();

    if (createErr || !created) {
      return { success: false, error: createErr?.message };
    }
    wishlist = created;
  }

  const { data: existing } = await supabase
    .from("wishlist_items")
    .select("id")
    .eq("wishlist_id", wishlist.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    await supabase.from("wishlist_items").delete().eq("id", existing.id);
    revalidatePath("/account/wishlist");
    return { success: true, wishlisted: false };
  }

  await supabase.from("wishlist_items").insert({
    wishlist_id: wishlist.id,
    product_id: productId,
  });

  revalidatePath("/account/wishlist");
  return { success: true, wishlisted: true };
}

export async function submitReviewAction(input: {
  productId: string;
  productSlug: string;
  rating: number;
  title?: string;
  comment: string;
}): Promise<{ success: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "AUTH_REQUIRED" };

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();

  // Check if the customer has a delivered/non-cancelled order containing this product
  const { data: purchaseCheck } = await supabase
    .from("order_items")
    .select("id, order:orders!inner(user_id, status)")
    .eq("product_id", parsed.data.productId)
    .eq("order.user_id", user.id)
    .neq("order.status", "cancelled")
    .limit(1);

  const isVerifiedPurchase = Boolean(purchaseCheck && purchaseCheck.length > 0);

  const { error } = await supabase.from("reviews").upsert(
    {
      product_id: parsed.data.productId,
      user_id: user.id,
      rating: parsed.data.rating,
      title: parsed.data.title || null,
      comment: parsed.data.comment,
      is_verified_purchase: isVerifiedPurchase,
      is_approved: true,
    },
    { onConflict: "product_id,user_id" }
  );

  if (error) return { success: false, error: error.message };

  revalidatePath(`/products/${parsed.data.productSlug}`);
  return { success: true };
}