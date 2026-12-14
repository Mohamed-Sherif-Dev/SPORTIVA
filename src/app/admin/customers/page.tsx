import type { Metadata } from "next";
import { formatPrice } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { requireAdmin } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Admin Customers",
};

export default async function AdminCustomersPage() {
  const [{ locale }] = await Promise.all([getI18n(), requireAdmin()]);
  const admin = createAdminClient();

  const [{ data: profiles }, { data: orders }] = await Promise.all([
    admin
      .from("profiles")
      .select("id, full_name, email, phone, created_at")
      .order("created_at", { ascending: false }),
    admin
      .from("orders")
      .select("user_id, total_amount, status"),
  ]);

  const statsMap = new Map<string, { count: number; spent: number }>();
  for (const o of orders ?? []) {
    if (!o.user_id || o.status === "cancelled") continue;
    const prev = statsMap.get(o.user_id) ?? { count: 0, spent: 0 };
    statsMap.set(o.user_id, {
      count: prev.count + 1,
      spent: prev.spent + Number(o.total_amount),
    });
  }

  return (
    <AdminShell locale={locale}>
      <div className="space-y-6">
        <h1 className="text-2xl font-black text-charcoal">
          {locale === "ar" ? "العملاء" : "Customers"}
        </h1>

        <div className="overflow-x-auto rounded-2xl border border-border bg-white">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-border bg-surface/60 text-xs text-muted">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">
                  {locale === "ar" ? "الاسم" : "Name"}
                </th>
                <th className="px-4 py-3 text-start font-semibold">
                  {locale === "ar" ? "البريد الإلكتروني" : "Email"}
                </th>
                <th className="px-4 py-3 text-start font-semibold">
                  {locale === "ar" ? "الهاتف" : "Phone"}
                </th>
                <th className="px-4 py-3 text-start font-semibold">
                  {locale === "ar" ? "الطلبات" : "Orders"}
                </th>
                <th className="px-4 py-3 text-end font-semibold">
                  {locale === "ar" ? "إجمالي الإنفاق" : "Total Spent"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(profiles ?? []).map((p) => {
                const st = statsMap.get(p.id) ?? { count: 0, spent: 0 };
                return (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-bold text-charcoal">
                      {p.full_name || "-"}
                    </td>
                    <td className="px-4 py-3 text-muted">{p.email || "-"}</td>
                    <td className="px-4 py-3 text-muted">{p.phone || "-"}</td>
                    <td className="px-4 py-3 font-semibold text-charcoal">
                      {st.count}
                    </td>
                    <td className="px-4 py-3 text-end font-bold text-charcoal">
                      {formatPrice(st.spent, locale)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}