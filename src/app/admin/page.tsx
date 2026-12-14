import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { formatPrice } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default async function AdminOverviewPage() {
  const [{ locale }] = await Promise.all([getI18n(), requireAdmin()]);
  const admin = createAdminClient();

  const [
    { data: orders },
    { count: customersCount },
    { count: productsCount },
    { data: lowStockRows },
  ] = await Promise.all([
    admin
      .from("orders")
      .select("id, order_number, status, total_amount, shipping_name, created_at")
      .order("created_at", { ascending: false }),
    admin.from("profiles").select("id", { count: "exact", head: true }),
    admin.from("products").select("id", { count: "exact", head: true }),
    admin
      .from("inventory")
      .select(
        `
        quantity,
        low_stock_threshold,
        variant:product_variants(
          sku,
          size,
          product:products(name_ar, name_en)
        )
      `
      )
      .order("quantity", { ascending: true }),
  ]);

  const allOrders = orders ?? [];
  const activeOrders = allOrders.filter((o) => o.status !== "cancelled");
  const totalRevenue = activeOrders.reduce(
    (sum, o) => sum + Number(o.total_amount),
    0
  );
  const pendingOrdersCount = allOrders.filter(
    (o) => o.status === "pending"
  ).length;
  const recentOrders = allOrders.slice(0, 6);

  const lowStockItems = (lowStockRows ?? []).filter(
    (row) => row.quantity <= row.low_stock_threshold
  );

  const statusCounts = allOrders.reduce<Record<string, number>>((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1;
    return acc;
  }, {});

  const kpis = [
    {
      label: locale === "ar" ? "إجمالي الإيرادات" : "Total Revenue",
      value: formatPrice(totalRevenue, locale),
      icon: DollarSign,
    },
    {
      label: locale === "ar" ? "إجمالي الطلبات" : "Total Orders",
      value: String(allOrders.length),
      sub:
        locale === "ar"
          ? `${pendingOrdersCount} طلب قيد الانتظار`
          : `${pendingOrdersCount} pending`,
      icon: ShoppingCart,
    },
    {
      label: locale === "ar" ? "العملاء" : "Customers",
      value: String(customersCount ?? 0),
      icon: Users,
    },
    {
      label: locale === "ar" ? "المنتجات" : "Products",
      value: String(productsCount ?? 0),
      sub:
        locale === "ar"
          ? `${lowStockItems.length} منخفض المخزون`
          : `${lowStockItems.length} low stock`,
      icon: Package,
    },
  ];

  return (
    <AdminShell locale={locale}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-black text-charcoal sm:text-3xl">
            {locale === "ar" ? "لوحة تحكم SPORTIVA" : "SPORTIVA Overview"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {locale === "ar"
              ? "ملخص مباشر للأداء والمبيعات والمخزون من قاعدة البيانات."
              : "Live store performance, orders, and inventory metrics."}
          </p>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-2xl border border-border bg-white p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted">
                    {kpi.label}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-charcoal text-lime">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="text-2xl font-black text-charcoal">{kpi.value}</p>
                {kpi.sub && <p className="text-xs text-muted">{kpi.sub}</p>}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent Orders */}
          <div className="rounded-2xl border border-border bg-white p-6 lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-charcoal">
                {locale === "ar" ? "أحدث الطلبات" : "Recent Orders"}
              </h2>
              <Link
                href="/admin/orders"
                className="text-xs font-bold text-charcoal underline"
              >
                {locale === "ar" ? "عرض الكل" : "View All"}
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-sm text-muted py-6">
                {locale === "ar" ? "لا توجد طلبات بعد." : "No orders yet."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-start text-sm">
                  <thead className="border-b border-border text-xs text-muted">
                    <tr>
                      <th className="py-2 text-start font-semibold">#</th>
                      <th className="py-2 text-start font-semibold">
                        {locale === "ar" ? "العميل" : "Customer"}
                      </th>
                      <th className="py-2 text-start font-semibold">
                        {locale === "ar" ? "الحالة" : "Status"}
                      </th>
                      <th className="py-2 text-end font-semibold">
                        {locale === "ar" ? "الإجمالي" : "Total"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td className="py-3 font-bold text-charcoal">
                          {order.order_number}
                        </td>
                        <td className="py-3 text-muted">
                          {order.shipping_name}
                        </td>
                        <td className="py-3">
                          <Badge>{order.status}</Badge>
                        </td>
                        <td className="py-3 text-end font-bold text-charcoal">
                          {formatPrice(Number(order.total_amount), locale)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Analytics & Low Stock */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-white p-6 space-y-4">
              <h2 className="text-lg font-black text-charcoal">
                {locale === "ar" ? "توزيع حالات الطلبات" : "Orders by Status"}
              </h2>
              {allOrders.length === 0 ? (
                <p className="text-sm text-muted">
                  {locale === "ar" ? "لا توجد بيانات." : "No data yet."}
                </p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(statusCounts).map(([status, count]) => {
                    const pct = Math.round((count / allOrders.length) * 100);
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="uppercase text-charcoal">
                            {status}
                          </span>
                          <span className="text-muted">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
                          <div
                            className="h-full rounded-full bg-charcoal"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-white p-6 space-y-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                <h2 className="text-lg font-black text-charcoal">
                  {locale === "ar" ? "تنبيهات المخزون" : "Low Stock Alerts"}
                </h2>
              </div>

              {lowStockItems.length === 0 ? (
                <p className="text-sm text-muted">
                  {locale === "ar"
                    ? "جميع المتغيرات بمخزون جيد."
                    : "All variants are well stocked."}
                </p>
              ) : (
                <ul className="space-y-2.5 text-xs">
                  {lowStockItems.slice(0, 6).map((row, idx) => {
                    const variant = Array.isArray(row.variant)
                      ? row.variant[0]
                      : row.variant;
                    const prod = variant
                      ? Array.isArray(variant.product)
                        ? variant.product[0]
                        : variant.product
                      : null;
                    return (
                      <li
                        key={variant?.sku ?? idx}
                        className="flex items-center justify-between rounded-xl bg-amber-50/70 px-3 py-2"
                      >
                        <span className="font-semibold text-charcoal truncate">
                          {(locale === "ar" ? prod?.name_ar : prod?.name_en) ??
                            variant?.sku}
                        </span>
                        <Badge variant="warning">{row.quantity}</Badge>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}