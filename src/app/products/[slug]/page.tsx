import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, Star } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { getProductBySlug, getProducts } from "@/services/catalog";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ReviewForm } from "@/components/storefront/ReviewForm";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [{ locale }, product] = await Promise.all([
    getI18n(),
    getProductBySlug(slug),
  ]);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const title = locale === "ar" ? product.name_ar : product.name_en;
  const description =
    (locale === "ar"
      ? product.short_description_ar
      : product.short_description_en) ?? title;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: product.images[0]?.url ? [product.images[0].url] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [{ locale, dict }, product, user] = await Promise.all([
    getI18n(),
    getProductBySlug(slug),
    getCurrentUser(),
  ]);

  if (!product) {
    notFound();
  }

  let initialWishlisted = false;
  if (user) {
    const supabase = await createClient();
    const { data: wish } = await supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (wish) {
      const { data: wishItem } = await supabase
        .from("wishlist_items")
        .select("id")
        .eq("wishlist_id", wish.id)
        .eq("product_id", product.id)
        .maybeSingle();
      initialWishlisted = Boolean(wishItem);
    }
  }

  const relatedResult = product.category
    ? await getProducts({ categorySlug: product.category.slug, pageSize: 5 })
    : { items: [] };

  const relatedProducts = relatedResult.items
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  const description =
    locale === "ar" ? product.description_ar : product.description_en;

  const specEntries = Object.entries(product.specifications);

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ProductDetailClient
          product={product}
          locale={locale}
          dict={dict.product}
          initialWishlisted={initialWishlisted}
        />

        {/* Description & Specifications */}
        <div className="mt-16 grid grid-cols-1 gap-10 border-t border-border pt-12 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-xl font-black text-charcoal">
              {dict.product.description}
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-base">
              {description ||
                (locale === "ar"
                  ? "لا يوجد وصف تفصيلي متاح حالياً."
                  : "No detailed description available.")}
            </p>
          </div>

          {specEntries.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-black text-charcoal">
                {dict.product.specifications}
              </h2>
              <div className="overflow-hidden rounded-2xl border border-border">
                <dl className="divide-y divide-border">
                  {specEntries.map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between bg-white px-4 py-3 text-sm"
                    >
                      <dt className="font-semibold text-muted">{key}</dt>
                      <dd className="font-bold text-charcoal">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}
        </div>

        {/* Customer Reviews & Review Form */}
        <div className="mt-16 border-t border-border pt-12 space-y-8">
          <h2 className="text-xl font-black text-charcoal">
            {dict.product.reviews} ({product.reviews.length})
          </h2>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              {product.reviews.length === 0 ? (
                <p className="rounded-2xl border border-border bg-surface/50 p-6 text-sm text-muted">
                  {locale === "ar"
                    ? "لا توجد تقييمات لهذا المنتج بعد."
                    : "No customer reviews yet for this product."}
                </p>
              ) : (
                product.reviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-2xl border border-border bg-white p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-charcoal">
                          {review.author_name}
                        </span>
                        {review.is_verified_purchase && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            {locale === "ar" ? "شراء موثق" : "Verified"}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-4 w-4 ${
                              idx < review.rating
                                ? "fill-lime text-charcoal"
                                : "text-border"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {review.title && (
                      <p className="text-sm font-semibold text-charcoal">
                        {review.title}
                      </p>
                    )}
                    <p className="text-sm text-muted">{review.comment}</p>
                  </div>
                ))
              )}
            </div>

            <div>
              <ReviewForm
                locale={locale}
                productId={product.id}
                productSlug={product.slug}
                isAuthenticated={Boolean(user)}
              />
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 border-t border-border pt-12">
            <h2 className="mb-8 text-2xl font-black text-charcoal">
              {dict.product.relatedProducts}
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  locale={locale}
                  dict={dict.product}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}