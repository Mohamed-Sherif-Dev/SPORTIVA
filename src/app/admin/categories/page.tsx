import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";

export const metadata: Metadata = {
  title: "Admin Categories",
};

export default async function AdminCategoriesPage() {
  const [{ locale }] = await Promise.all([getI18n(), requireAdmin()]);
  const admin = createAdminClient();

  const { data: categories } = await admin
    .from("categories")
    .select("id, slug, name_ar, name_en, display_order")
    .order("display_order", { ascending: true });

  return (
    <AdminShell locale={locale}>
      <AdminCategoriesClient locale={locale} categories={categories ?? []} />
    </AdminShell>
  );
}