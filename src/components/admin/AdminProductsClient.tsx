"use client";

import { useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { formatPrice, type Locale } from "@/lib/i18n/config";
import {
  createProductAction,
  createVariantAction,
  deleteProductImageAction,
  toggleProductActiveAction,
  updateInventoryAction,
  uploadProductImageAction,
} from "@/actions/admin";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export interface AdminProductRow {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  base_price: number;
  discount_price: number | null;
  is_active: boolean;
  category_name: string;
  images: { id: string; storage_path: string; url: string }[];
  variants: {
    id: string;
    sku: string;
    size: string | null;
    color_name_en: string | null;
    quantity: number;
  }[];
}

interface AdminProductsClientProps {
  locale: Locale;
  products: AdminProductRow[];
  categories: { id: string; name_ar: string; name_en: string }[];
  brands: { id: string; name: string }[];
}

export function AdminProductsClient({
  locale,
  products,
  categories,
  brands,
}: AdminProductsClientProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [brandId, setBrandId] = useState(brands[0]?.id ?? "");
  const [slug, setSlug] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [variantProductId, setVariantProductId] = useState<string | null>(null);
  const [sku, setSku] = useState("");
  const [size, setSize] = useState("");
  const [colorEn, setColorEn] = useState("");
  const [varQty, setVarQty] = useState("10");

  const [isPending, startTransition] = useTransition();

  function handleCreateProduct(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await createProductAction({
        categoryId,
        brandId: brandId || null,
        slug,
        nameAr,
        nameEn,
        basePrice: Number(basePrice),
        discountPrice: discountPrice ? Number(discountPrice) : null,
      });

      if (!res.success) {
        setError(res.error ?? "Failed to create product.");
        return;
      }

      setShowCreate(false);
      setSlug("");
      setNameAr("");
      setNameEn("");
      setBasePrice("");
      setDiscountPrice("");
    });
  }

  function handleAddVariant(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!variantProductId) return;
    setError(null);

    startTransition(async () => {
      const res = await createVariantAction({
        productId: variantProductId,
        sku,
        size: size || undefined,
        colorNameEn: colorEn || undefined,
        quantity: Number.parseInt(varQty, 10) || 0,
      });

      if (!res.success) {
        setError(res.error ?? "Failed to add variant.");
        return;
      }

      setVariantProductId(null);
      setSku("");
      setSize("");
      setColorEn("");
      setVarQty("10");
    });
  }

  function handleImageUpload(
    productId: string,
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    const fd = new FormData();
    fd.append("productId", productId);
    fd.append("file", file);

    startTransition(async () => {
      const res = await uploadProductImageAction(fd);
      if (!res.success) {
        setError(res.error ?? "Image upload failed.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-black text-charcoal">
          {locale === "ar" ? "إدارة المنتجات والمخزون" : "Products & Inventory"}
        </h1>
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => setShowCreate((v) => !v)}
        >
          <Plus className="h-4 w-4" />
          <span>{locale === "ar" ? "منتج جديد" : "New Product"}</span>
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreateProduct}
          className="rounded-2xl border border-border bg-white p-6 space-y-4"
        >
          <h2 className="text-base font-black text-charcoal">
            {locale === "ar" ? "إضافة منتج جديد" : "Create Product"}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-charcoal">
                {locale === "ar" ? "التصنيف" : "Category"}
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-border bg-white px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {locale === "ar" ? c.name_ar : c.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-charcoal">
                {locale === "ar" ? "العلامة التجارية" : "Brand"}
              </label>
              <select
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-border bg-white px-3 text-sm"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Slug (URL)"
              required
              placeholder="pro-running-jacket"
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
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={locale === "ar" ? "السعر الأساسي (EGP)" : "Base Price (EGP)"}
              type="number"
              min={0}
              step="0.01"
              required
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
            />
            <Input
              label={
                locale === "ar"
                  ? "سعر الخصم (اختياري)"
                  : "Discount Price (Optional)"
              }
              type="number"
              min={0}
              step="0.01"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
            />
          </div>

          <div className="flex gap-3">
            <Button type="submit" variant="accent" isLoading={isPending}>
              {locale === "ar" ? "حفظ المنتج" : "Create Product"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCreate(false)}
            >
              {locale === "ar" ? "إلغاء" : "Cancel"}
            </Button>
          </div>
        </form>
      )}

      {/* Products List */}
      <div className="space-y-4">
        {products.map((prod) => (
          <div
            key={prod.id}
            className="rounded-2xl border border-border bg-white p-5 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-charcoal">
                    {locale === "ar" ? prod.name_ar : prod.name_en}
                  </h3>
                  <Badge variant={prod.is_active ? "success" : "danger"}>
                    {prod.is_active
                      ? locale === "ar"
                        ? "نشط"
                        : "Active"
                      : locale === "ar"
                        ? "مؤرشف"
                        : "Archived"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {prod.category_name} • /{prod.slug} •{" "}
                  {formatPrice(prod.discount_price ?? prod.base_price, locale)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-bold text-charcoal hover:bg-surface/80">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>{locale === "ar" ? "رفع صورة" : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => handleImageUpload(prod.id, e)}
                  />
                </label>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setVariantProductId(
                      variantProductId === prod.id ? null : prod.id
                    )
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{locale === "ar" ? "متغير" : "Variant"}</span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      await toggleProductActiveAction(prod.id, !prod.is_active);
                    })
                  }
                >
                  {prod.is_active
                    ? locale === "ar"
                      ? "أرشفة"
                      : "Archive"
                    : locale === "ar"
                      ? "تفعيل"
                      : "Activate"}
                </Button>
              </div>
            </div>

            {/* Product Images */}
            {prod.images.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {prod.images.map((img) => (
                  <div
                    key={img.id}
                    className="group relative h-20 w-20 overflow-hidden rounded-xl border border-border"
                  >
                    <Image
                      src={img.url}
                      alt={prod.name_en}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          await deleteProductImageAction(
                            img.id,
                            img.storage_path
                          );
                        })
                      }
                      className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 cursor-pointer"
                      aria-label="Delete image"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add Variant Inline Form */}
            {variantProductId === prod.id && (
              <form
                onSubmit={handleAddVariant}
                className="grid grid-cols-1 gap-3 rounded-xl bg-surface p-4 sm:grid-cols-5 sm:items-end"
              >
                <Input
                  label="SKU"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                />
                <Input
                  label={locale === "ar" ? "المقاس" : "Size"}
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                />
                <Input
                  label={locale === "ar" ? "اللون (EN)" : "Color (EN)"}
                  value={colorEn}
                  onChange={(e) => setColorEn(e.target.value)}
                />
                <Input
                  label={locale === "ar" ? "الكمية" : "Stock"}
                  type="number"
                  min={0}
                  required
                  value={varQty}
                  onChange={(e) => setVarQty(e.target.value)}
                />
                <Button type="submit" variant="accent" size="md" isLoading={isPending}>
                  {locale === "ar" ? "إضافة" : "Add"}
                </Button>
              </form>
            )}

            {/* Variants & Stock */}
            {prod.variants.length > 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {prod.variants.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface/50 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-charcoal truncate">
                        {v.sku}
                      </p>
                      <p className="text-muted">
                        {[v.size, v.color_name_en].filter(Boolean).join(" / ") ||
                          "Standard"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        defaultValue={v.quantity}
                        onBlur={(e) => {
                          const next = Number.parseInt(e.target.value, 10);
                          if (!Number.isNaN(next) && next !== v.quantity) {
                            startTransition(async () => {
                              await updateInventoryAction(v.id, next);
                            });
                          }
                        }}
                        className="h-8 w-16 rounded-lg border border-border bg-white px-2 text-center font-bold text-charcoal"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}