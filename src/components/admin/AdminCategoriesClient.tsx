"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { createCategoryAction, deleteCategoryAction } from "@/actions/admin";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export interface AdminCategoryRow {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  display_order: number;
}

interface AdminCategoriesClientProps {
  locale: Locale;
  categories: AdminCategoryRow[];
}

export function AdminCategoriesClient({
  locale,
  categories,
}: AdminCategoriesClientProps) {
  const [slug, setSlug] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await createCategoryAction({
        slug,
        nameAr,
        nameEn,
        displayOrder: Number.parseInt(displayOrder, 10) || 0,
      });

      if (!res.success) {
        setError(res.error ?? "Failed to create category.");
        return;
      }

      setSlug("");
      setNameAr("");
      setNameEn("");
      setDisplayOrder("0");
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-charcoal">
        {locale === "ar" ? "إدارة التصنيفات" : "Categories"}
      </h1>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-border bg-white p-6 space-y-4"
      >
        <h2 className="text-base font-black text-charcoal">
          {locale === "ar" ? "إضافة تصنيف جديد" : "Add Category"}
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Input
            label="Slug"
            required
            placeholder="running-gear"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
          <Input
            label={locale === "ar" ? "الاسم بالعربية" : "Name (AR)"}
            required
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
          />
          <Input
            label={locale === "ar" ? "الاسم بالإنجليزية" : "Name (EN)"}
            required
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
          />
          <Input
            label={locale === "ar" ? "الترتيب" : "Order"}
            type="number"
            min={0}
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
          />
        </div>

        {error && (
          <p className="text-xs font-semibold text-red-600">{error}</p>
        )}

        <Button type="submit" variant="accent" isLoading={isPending}>
          <Plus className="h-4 w-4" />
          <span>{locale === "ar" ? "إضافة التصنيف" : "Create Category"}</span>
        </Button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-border bg-surface/60 text-xs text-muted">
            <tr>
              <th className="px-4 py-3 text-start font-semibold">Slug</th>
              <th className="px-4 py-3 text-start font-semibold">
                {locale === "ar" ? "الاسم" : "Name"}
              </th>
              <th className="px-4 py-3 text-start font-semibold">
                {locale === "ar" ? "الترتيب" : "Order"}
              </th>
              <th className="px-4 py-3 text-end font-semibold">
                {locale === "ar" ? "إجراء" : "Action"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-4 py-3 font-mono text-xs text-muted">
                  {cat.slug}
                </td>
                <td className="px-4 py-3 font-bold text-charcoal">
                  {locale === "ar" ? cat.name_ar : cat.name_en}
                </td>
                <td className="px-4 py-3 text-muted">{cat.display_order}</td>
                <td className="px-4 py-3 text-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    onClick={() => {
                      setError(null);
                      startTransition(async () => {
                        const res = await deleteCategoryAction(cat.id);
                        if (!res.success) {
                          setError(res.error ?? "Delete failed.");
                        }
                      });
                    }}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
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