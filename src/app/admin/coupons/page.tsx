import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  AdminCouponsClient,
  type AdminCouponRow,
} from "@/components/admin/AdminCouponsClient";

export const metadata: Metadata = {
  title: "Admin Coupons",
};

export default async function AdminCouponsPage() {
  const [{ locale }] = await Promise.all([getI18n(), requireAdmin()]);
  const admin = createAdminClient();

  const { data } = await admin
    .from("coupons")
    .select(
      "id, code, discount_type, discount_value, min_order_amount, usage_limit, usage_count, expires_at, is_active"
    )
    .order("created_at", { ascending: false });

  const coupons: AdminCouponRow[] = (data ?? []).map((c) => ({
    id: c.id,
    code: c.code,
    discount_type: c.discount_type,
    discount_value: Number(c.discount_value),
    min_order_amount: Number(c.min_order_amount),
    usage_limit: c.usage_limit,
    usage_count: c.usage_count,
    expires_at: c.expires_at,
    is_active: c.is_active,
  }));

  return (
    <AdminShell locale={locale}>
      <AdminCouponsClient locale={locale} coupons={coupons} />
    </AdminShell>
  );
}