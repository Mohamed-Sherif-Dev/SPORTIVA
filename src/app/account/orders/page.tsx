import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { formatPrice } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { AccountShell } from "@/components/account/AccountShell";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "My Orders",
};

const statusBadgeVariant: Record<string, BadgeVariant> = {
  pending: "warning",
  confirmed: "default",
  processing: "default",
  shipped: "lime",
  delivered: "success",
  cancelled: "danger",
};

export default async function AccountOrdersPage() {
  const [{ locale }, user] = await Promise.all([
    getI18n(),
    requireUser("/login"),
  ]);

  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select(
      `
      id,
      order_number,
      status,
      subtotal,
      discount_amount,
      shipping_fee,
      total_amount,
      shipping_governorate,
      shipping_city,
      created_at,
      order_items(id, product_name_ar, product_name_en, variant_label, quantity, line_total)
    `
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <StorefrontShell>
      <AccountShell locale={locale}>
        <div className="space-y-6">
          <h1 className="text-2xl font-black text-charcoal">
            {locale === "ar" ? "سجل طلباتي" : "Order History"}
          </h1>

          {!orders || orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/40 px-6 py-16 text-center">
              <Package className="mb-3 h-10 w-10 text-muted" />
              <p className="text-sm font-semibold text-muted">
                {locale === "ar"
                  ? "لم تقم بإجراء أي طلبات بعد."
                  : "You haven't placed any orders yet."}
              </p>
              <Link
                href="/shop"
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-charcoal px-5 text-sm font-bold text-white"
              >
                {locale === "ar" ? "تصفح المتجر" : "Start Shopping"}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-border bg-white p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                    <div>
                      <p className="text-sm font-black text-charcoal">
                        {order.order_number}
                      </p>
                      <p className="text-xs text-muted">
                        {new Date(order.created_at).toLocaleDateString(
                          locale === "ar" ? "ar-EG" : "en-EG",
                          { year: "numeric", month: "short", day: "numeric" }
                        )}{" "}
                        • {order.shipping_governorate}, {order.shipping_city}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge
                        variant={statusBadgeVariant[order.status] ?? "default"}
                      >
                        {order.status.toUpperCase()}
                      </Badge>
                      <span className="text-base font-black text-charcoal">
                        {formatPrice(Number(order.total_amount), locale)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {(order.order_items ?? []).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-charcoal">
                          {locale === "ar"
                            ? item.product_name_ar
                            : item.product_name_en}{" "}
                          {item.variant_label ? `(${item.variant_label})` : ""}{" "}
                          <span className="text-muted">x{item.quantity}</span>
                        </span>
                        <span className="font-semibold text-charcoal">
                          {formatPrice(Number(item.line_total), locale)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </AccountShell>
    </StorefrontShell>
  );
}