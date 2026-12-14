import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  AdminProductsClient,
  type AdminProductRow,
} from "@/components/admin/AdminProductsClient";

export const metadata: Metadata = {
  title: "Admin Products",
};

export default async function AdminProductsPage() {
  const [{ locale }] = await Promise.all([getI18n(), requireAdmin()]);
  const admin = createAdminClient();

  const [{ data: rawProducts }, { data: categories }, { data: brands }] =
    await Promise.all([
      admin
        .from("products")
        .select(
          `
          id,
          slug,
          name_ar,
          name_en,
          base_price,
          discount_price,
          is_active,
          category:categories(name_ar, name_en),
          product_images(id, storage_path, url, display_order),
          product_variants(
            id,
            sku,
            size,
            color_name_en,
            inventory(quantity)
          )
        `
        )
        .order("created_at", { ascending: false }),
      admin
        .from("categories")
        .select("id, name_ar, name_en")
        .order("display_order", { ascending: true }),
      admin.from("brands").select("id, name").order("name", { ascending: true }),
    ]);

  const products: AdminProductRow[] = (rawProducts ?? []).map((p) => {
    const cat = Array.isArray(p.category) ? p.category[0] : p.category;
    const categoryName = cat
      ? locale === "ar"
        ? cat.name_ar
        : cat.name_en
      : "-";

    const images = [...(p.product_images ?? [])]
      .sort((a, b) => a.display_order - b.display_order)
      .map((img) => ({
        id: img.id,
        storage_path: img.storage_path,
        url: img.url,
      }));

    const variants = (p.product_variants ?? []).map((v) => {
      const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
      return {
        id: v.id,
        sku: v.sku,
        size: v.size,
        color_name_en: v.color_name_en,
        quantity: inv?.quantity ?? 0,
      };
    });

    return {
      id: p.id,
      slug: p.slug,
      name_ar: p.name_ar,
      name_en: p.name_en,
      base_price: Number(p.base_price),
      discount_price:
        p.discount_price !== null ? Number(p.discount_price) : null,
      is_active: p.is_active,
      category_name: categoryName,
      images,
      variants,
    };
  });

  return (
    <AdminShell locale={locale}>
      <AdminProductsClient
        locale={locale}
        products={products}
        categories={categories ?? []}
        brands={brands ?? []}
      />
    </AdminShell>
  );
}