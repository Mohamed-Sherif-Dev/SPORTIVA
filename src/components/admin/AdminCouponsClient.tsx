"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { formatPrice, type Locale } from "@/lib/i18n/config";
import { createCouponAction, toggleCouponActiveAction } from "@/actions/admin";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export interface AdminCouponRow {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  usage_limit: number | null;
  usage_count: number;
  expires_at: string | null;
  is_active: boolean;
}

interface AdminCouponsClientProps {
  locale: Locale;
  coupons: AdminCouponRow[];
}

export function AdminCouponsClient({
  locale,
  coupons,
}: AdminCouponsClientProps) {
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [discountValue, setDiscountValue] = useState("");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [usageLimit, setUsageLimit] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await createCouponAction({
        code,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount) || 0,
        usageLimit: usageLimit ? Number.parseInt(usageLimit, 10) : null,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      });

      if (!res.success) {
        setError(res.error ?? "Failed to create coupon.");
        return;
      }

      setCode("");
      setDiscountValue("");
      setMinOrderAmount("0");
      setUsageLimit("");
      setExpiresAt("");
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-charcoal">
        {locale === "ar" ? "إدارة كوبونات الخصم" : "Coupons Management"}
      </h1>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-border bg-white p-6 space-y-4"
      >
        <h2 className="text-base font-black text-charcoal">
          {locale === "ar" ? "إنشاء كوبون جديد" : "Create Coupon"}
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label={locale === "ar" ? "كود الخصم" : "Code"}
            required
            placeholder="FIT15"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-charcoal">
              {locale === "ar" ? "نوع الخصم" : "Discount Type"}
            </label>
            <select
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as "percentage" | "fixed")
              }
              className="flex h-11 w-full rounded-xl border border-border bg-white px-3 text-sm"
            >
              <option value="percentage">
                {locale === "ar" ? "نسبة مئوية (%)" : "Percentage (%)"}
              </option>
              <option value="fixed">
                {locale === "ar" ? "مبلغ ثابت (EGP)" : "Fixed Amount (EGP)"}
              </option>
            </select>
          </div>

          <Input
            label={locale === "ar" ? "قيمة الخصم" : "Value"}
            type="number"
            min={1}
            step="0.01"
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label={locale === "ar" ? "الحد الأدنى للطلب" : "Min Order (EGP)"}
            type="number"
            min={0}
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
          />
          <Input
            label={locale === "ar" ? "حد الاستخدام (اختياري)" : "Usage Limit"}
            type="number"
            min={1}
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
          />
          <Input
            label={locale === "ar" ? "تاريخ الانتهاء (اختياري)" : "Expires At"}
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
          />
        </div>

        {error && (
          <p className="text-xs font-semibold text-red-600">{error}</p>
        )}

        <Button type="submit" variant="accent" isLoading={isPending}>
          <Plus className="h-4 w-4" />
          <span>{locale === "ar" ? "إنشاء الكوبون" : "Create Coupon"}</span>
        </Button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-border bg-white">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-border bg-surface/60 text-xs text-muted">
            <tr>
              <th className="px-4 py-3 text-start font-semibold">Code</th>
              <th className="px-4 py-3 text-start font-semibold">
                {locale === "ar" ? "الخصم" : "Discount"}
              </th>
              <th className="px-4 py-3 text-start font-semibold">
                {locale === "ar" ? "الحد الأدنى" : "Min Order"}
              </th>
              <th className="px-4 py-3 text-start font-semibold">
                {locale === "ar" ? "الاستخدام" : "Usage"}
              </th>
              <th className="px-4 py-3 text-start font-semibold">
                {locale === "ar" ? "الحالة" : "Status"}
              </th>
              <th className="px-4 py-3 text-end font-semibold">
                {locale === "ar" ? "إجراء" : "Action"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-mono font-bold text-charcoal">
                  {c.code}
                </td>
                <td className="px-4 py-3 font-semibold text-charcoal">
                  {c.discount_type === "percentage"
                    ? `${c.discount_value}%`
                    : formatPrice(c.discount_value, locale)}
                </td>
                <td className="px-4 py-3 text-muted">
                  {formatPrice(c.min_order_amount, locale)}
                </td>
                <td className="px-4 py-3 text-muted">
                  {c.usage_count} / {c.usage_limit ?? "∞"}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={c.is_active ? "success" : "danger"}>
                    {c.is_active
                      ? locale === "ar"
                        ? "مفعل"
                        : "Active"
                      : locale === "ar"
                        ? "معطل"
                        : "Disabled"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        await toggleCouponActiveAction(c.id, !c.is_active);
                      })
                    }
                  >
                    {c.is_active
                      ? locale === "ar"
                        ? "تعطيل"
                        : "Disable"
                      : locale === "ar"
                        ? "تفعيل"
                        : "Enable"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}