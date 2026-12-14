"use client";

import { useMemo, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { formatPrice, type Locale } from "@/lib/i18n/config";
import type { Database } from "@/types/database";
import { updateOrderStatusAction } from "@/actions/admin";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";

type OrderStatus = Database["public"]["Enums"]["order_status"];

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "processing", "cancelled"],
  confirmed: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

const statusBadgeVariant: Record<OrderStatus, BadgeVariant> = {
  pending: "warning",
  confirmed: "default",
  processing: "default",
  shipped: "lime",
  delivered: "success",
  cancelled: "danger",
};

export interface AdminOrderRow {
  id: string;
  order_number: string;
  status: OrderStatus;
  total_amount: number;
  shipping_name: string;
  shipping_phone: string;
  shipping_governorate: string;
  shipping_city: string;
  shipping_address: string;
  created_at: string;
  items: {
    id: string;
    product_name_ar: string;
    product_name_en: string;
    variant_label: string | null;
    quantity: number;
    line_total: number;
  }[];
}

interface AdminOrdersClientProps {
  locale: Locale;
  orders: AdminOrderRow[];
}

export function AdminOrdersClient({ locale, orders }: AdminOrdersClientProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!term) return true;
      return (
        o.order_number.toLowerCase().includes(term) ||
        o.shipping_name.toLowerCase().includes(term) ||
        o.shipping_phone.includes(term)
      );
    });
  }, [orders, search, statusFilter]);

  function handleTransition(orderId: string, nextStatus: OrderStatus) {
    setError(null);
    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, nextStatus);
      if (!res.success) {
        setError(res.error ?? "Failed to update order status.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-charcoal">
        {locale === "ar" ? "إدارة الطلبات" : "Orders Management"}
      </h1>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-60">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              locale === "ar"
                ? "بحث برقم الطلب أو الاسم أو الهاتف..."
                : "Search order #, name, or phone..."
            }
            className="h-10 w-full rounded-xl border border-border bg-white ps-9 pe-3 text-sm focus:border-charcoal focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-border bg-white px-3 text-sm font-semibold text-charcoal"
        >
          <option value="all">
            {locale === "ar" ? "كل الحالات" : "All Statuses"}
          </option>
          {(
            [
              "pending",
              "confirmed",
              "processing",
              "shipped",
              "delivered",
              "cancelled",
            ] as const
          ).map((st) => (
            <option key={st} value={st}>
              {st.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-border bg-white p-10 text-center text-sm text-muted">
            {locale === "ar" ? "لا توجد طلبات مطابقة." : "No matching orders."}
          </div>
        ) : (
          filtered.map((order) => {
            const nextOptions = VALID_TRANSITIONS[order.status] ?? [];
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-border bg-white p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-base font-black text-charcoal">
                        {order.order_number}
                      </span>
                      <Badge variant={statusBadgeVariant[order.status]}>
                        {order.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {order.shipping_name} • {order.shipping_phone} •{" "}
                      {order.shipping_governorate}, {order.shipping_city} —{" "}
                      {order.shipping_address}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-black text-charcoal">
                      {formatPrice(order.total_amount, locale)}
                    </span>

                    {nextOptions.length > 0 && (
                      <select
                        disabled={isPending}
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            handleTransition(
                              order.id,
                              e.target.value as OrderStatus
                            );
                          }
                        }}
                        className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs font-bold text-charcoal cursor-pointer"
                      >
                        <option value="">
                          {locale === "ar" ? "تغيير الحالة..." : "Update Status..."}
                        </option>
                        {nextOptions.map((st) => (
                          <option key={st} value={st}>
                            {st.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-charcoal"
                    >
                      <span>
                        {locale === "ar"
                          ? item.product_name_ar
                          : item.product_name_en}{" "}
                        {item.variant_label ? `(${item.variant_label})` : ""} ×{" "}
                        {item.quantity}
                      </span>
                      <span className="font-bold">
                        {formatPrice(item.line_total, locale)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}