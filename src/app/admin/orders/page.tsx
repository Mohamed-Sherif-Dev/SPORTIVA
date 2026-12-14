import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  AdminOrdersClient,
  type AdminOrderRow,
} from "@/components/admin/AdminOrdersClient";

export const metadata: Metadata = {
  title: "Admin Orders",
};

export default async function AdminOrdersPage() {
  const [{ locale }] = await Promise.all([getI18n(), requireAdmin()]);
  const admin = createAdminClient();

  const { data: rawOrders } = await admin
    .from("orders")
    .select(
      `
      id,
      order_number,
      status,
      total_amount,
      shipping_name,
      shipping_phone,
      shipping_governorate,
      shipping_city,
      shipping_address,
      created_at,
      order_items(id, product_name_ar, product_name_en, variant_label, quantity, line_total)
    `
    )
    .order("created_at", { ascending: false });

  const orders: AdminOrderRow[] = (rawOrders ?? []).map((o) => ({
    id: o.id,
    order_number: o.order_number,
    status: o.status,
    total_amount: Number(o.total_amount),
    shipping_name: o.shipping_name,
    shipping_phone: o.shipping_phone,
    shipping_governorate: o.shipping_governorate,
    shipping_city: o.shipping_city,
    shipping_address: o.shipping_address,
    created_at: o.created_at,
    items: (o.order_items ?? []).map((item) => ({
      id: item.id,
      product_name_ar: item.product_name_ar,
      product_name_en: item.product_name_en,
      variant_label: item.variant_label,
      quantity: item.quantity,
      line_total: Number(item.line_total),
    })),
  }));

  return (
    <AdminShell locale={locale}>
      <AdminOrdersClient locale={locale} orders={orders} />
    </AdminShell>
  );
}