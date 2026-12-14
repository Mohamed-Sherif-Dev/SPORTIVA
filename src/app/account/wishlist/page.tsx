import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { AccountShell } from "@/components/account/AccountShell";
import {
  WishlistClient,
  type WishlistProductItem,
} from "@/components/account/WishlistClient";

export const metadata: Metadata = {
  title: "My Wishlist",
};

interface RawVariant {
  id: string;
  size: string | null;
  color_name_ar: string | null;
  color_name_en: string | null;
  price_override: number | null;
  is_active: boolean;
  inventory:
    | { quantity: number; reserved_quantity: number }[]
    | { quantity: number; reserved_quantity: number }
    | null;
}

interface RawProduct {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  base_price: number;
  discount_price: number | null;
  product_images: { url: string; is_primary: boolean; display_order: number }[];
  product_variants: RawVariant[];
}

export default async function AccountWishlistPage() {
  const [{ locale }, user] = await Promise.all([
    getI18n(),
    requireUser("/login"),
  ]);

  const supabase = await createClient();
  const { data: wishlist } = await supabase
    .from("wishlists")
    .select(
      `
      id,
      wishlist_items(
        product:products(
          id,
          slug,
          name_ar,
          name_en,
          base_price,
          discount_price,
          product_images(url, is_primary, display_order),
          product_variants(
            id,
            size,
            color_name_ar,
            color_name_en,
            price_override,
            is_active,
            inventory(quantity, reserved_quantity)
          )
        )
      )
    `
    )
    .eq("user_id", user.id)
    .maybeSingle();

  const items: WishlistProductItem[] = [];

  for (const row of wishlist?.wishlist_items ?? []) {
    const rawProd = Array.isArray(row.product) ? row.product[0] : row.product;
    const prod = rawProd as RawProduct | null | undefined;
    if (!prod) continue;

    const sortedImgs = [...(prod.product_images ?? [])].sort(
      (a, b) => a.display_order - b.display_order
    );
    const primaryImg =
      sortedImgs.find((i) => i.is_primary)?.url ?? sortedImgs[0]?.url ?? null;

    const activeVariants = (prod.product_variants ?? []).filter(
      (v) => v.is_active
    );

    let defaultVariant: WishlistProductItem["defaultVariant"] = null;
    for (const v of activeVariants) {
      const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
      const stock = Math.max(
        0,
        (inv?.quantity ?? 0) - (inv?.reserved_quantity ?? 0)
      );
      if (stock > 0) {
        defaultVariant = {
          id: v.id,
          size: v.size,
          colorNameAr: v.color_name_ar,
          colorNameEn: v.color_name_en,
          maxStock: stock,
        };
        break;
      }
    }

    items.push({
      productId: prod.id,
      slug: prod.slug,
      nameAr: prod.name_ar,
      nameEn: prod.name_en,
      price: Number(prod.discount_price ?? prod.base_price),
      imageUrl: primaryImg,
      defaultVariant,
    });
  }

  return (
    <StorefrontShell>
      <AccountShell locale={locale}>
        <WishlistClient locale={locale} items={items} />
      </AccountShell>
    </StorefrontShell>
  );
}