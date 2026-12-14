import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import {
  getActiveCategories,
  getProducts,
  type ProductListItem,
} from "@/services/catalog";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { HeroSection } from "@/components/storefront/HeroSection";
import { ProductCard } from "@/components/storefront/ProductCard";
import { NewsletterSection } from "@/components/storefront/NewsletterSection";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface CollectionSectionProps {
  title: string;
  subtitle?: string;
  viewAllHref: string;
  viewAllLabel: string;
  products: ProductListItem[];
  locale: Locale;
  productDict: Dictionary["product"];
  mutedBg?: boolean;
}

function CollectionSection({
  title,
  subtitle,
  viewAllHref,
  viewAllLabel,
  products,
  locale,
  productDict,
  mutedBg = false,
}: CollectionSectionProps) {
  if (products.length === 0) return null;

  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section className={mutedBg ? "bg-surface/70" : "bg-white"}>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-charcoal sm:text-3xl">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1.5 text-sm text-muted sm:text-base">
                {subtitle}
              </p>
            )}
          </div>
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-charcoal hover:text-charcoal/70 shrink-0"
          >
            <span>{viewAllLabel}</span>
            <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              locale={locale}
              dict={productDict}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const { locale, dict } = await getI18n();
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  const [
    categories,
    bestSellers,
    newArrivals,
    sportswear,
    athleticShoes,
    gymEquipment,
    accessories,
    nutrition,
  ] = await Promise.all([
    getActiveCategories(),
    getProducts({ sort: "popular", pageSize: 4 }),
    getProducts({ sort: "newest", pageSize: 4 }),
    getProducts({ categorySlug: "sportswear", pageSize: 4 }),
    getProducts({ categorySlug: "athletic-shoes", pageSize: 4 }),
    getProducts({ categorySlug: "gym-equipment", pageSize: 4 }),
    getProducts({ categorySlug: "sports-accessories", pageSize: 4 }),
    getProducts({ categorySlug: "sports-nutrition", pageSize: 4 }),
  ]);

  const testimonials =
    locale === "ar"
      ? [
          {
            name: "أحمد محمود — القاهرة",
            role: "عداء ماراثون",
            quote:
              "جودة حذاء الجري ممتازة ومريحة جداً في المسافات الطويلة، والتوصيل وصل في يومين فقط.",
          },
          {
            name: "سارة خالد — الإسكندرية",
            role: "مدربة لياقة بدنية",
            quote:
              "خامات الملابس الرياضية عملية وخفيفة، والدفع عند الاستلام وفّر لي راحة وأمان في الطلب.",
          },
          {
            name: "كريم طارق — الجيزة",
            role: "لاعب كمال أجسام",
            quote:
              "معدات الجيم والدامبلز أصلية ومتينة جداً. تجربة شراء احترافية من أول خطوة.",
          },
        ]
      : [
          {
            name: "Ahmed Mahmoud — Cairo",
            role: "Marathon Runner",
            quote:
              "The cushioning on the Velocity Knit Runner is top-tier for long road sessions, and delivery arrived in two days.",
          },
          {
            name: "Sara Khaled — Alexandria",
            role: "Fitness Coach",
            quote:
              "Breathable fabrics that actually hold up through daily coaching, with smooth Cash on Delivery service.",
          },
          {
            name: "Karim Tarek — Giza",
            role: "Strength Athlete",
            quote:
              "Solid rubber hex dumbbells and authentic supplements. Feels like a true international sports store.",
          },
        ];

  const whyItems = [
    { icon: Award, title: dict.home.why1Title, desc: dict.home.why1Desc },
    { icon: ShieldCheck, title: dict.home.why2Title, desc: dict.home.why2Desc },
    { icon: Truck, title: dict.home.why3Title, desc: dict.home.why3Desc },
    { icon: RefreshCw, title: dict.home.why4Title, desc: dict.home.why4Desc },
  ];

  return (
    <StorefrontShell>
      {/* 3. Animated Luxury Hero Section */}
      <HeroSection locale={locale} dict={dict.hero} />

      {/* 4. Featured Categories */}
      <section className="bg-white border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-charcoal sm:text-3xl">
                {dict.home.featuredCategories}
              </h2>
              <p className="mt-1.5 text-sm text-muted sm:text-base">
                {dict.home.featuredCategoriesSub}
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-charcoal hover:text-charcoal/70 shrink-0"
            >
              <span>{dict.home.viewAll}</span>
              <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-all hover:border-charcoal hover:bg-charcoal hover:text-white"
              >
                <span className="inline-block h-2.5 w-2.5 rounded-sm bg-lime" />
                <div className="mt-6">
                  <h3 className="text-base font-bold">
                    {locale === "ar" ? cat.name_ar : cat.name_en}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted group-hover:text-white/70">
                    {locale === "ar" ? cat.description_ar : cat.description_en}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Best-Selling Products */}
      <CollectionSection
        title={dict.home.bestSellers}
        subtitle={dict.home.bestSellersSub}
        viewAllHref="/shop?sort=popular"
        viewAllLabel={dict.home.viewAll}
        products={bestSellers.items}
        locale={locale}
        productDict={dict.product}
      />

      {/* 6. New Arrivals */}
      <CollectionSection
        title={dict.home.newArrivals}
        subtitle={dict.home.newArrivalsSub}
        viewAllHref="/shop?sort=newest"
        viewAllLabel={dict.home.viewAll}
        products={newArrivals.items}
        locale={locale}
        productDict={dict.product}
        mutedBg
      />

      {/* 7. Promotional Campaign Banner */}
      <section className="bg-charcoal text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-lime">
              {dict.home.promoEyebrow}
            </span>
            <h2 className="text-2xl font-black sm:text-4xl">
              {dict.home.promoTitle}
            </h2>
            <p className="text-sm text-white/75 sm:text-base">
              {dict.home.promoSubtitle}
            </p>
          </div>
          <Link
            href="/shop?category=gym-equipment"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-lime px-7 text-sm font-bold text-charcoal transition-colors hover:bg-lime-hover"
          >
            <span>{dict.home.promoCta}</span>
            <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 8. Sportswear Collection */}
      <CollectionSection
        title={locale === "ar" ? "مجموعة الملابس الرياضية" : "Sportswear Collection"}
        viewAllHref="/shop?category=sportswear"
        viewAllLabel={dict.home.viewAll}
        products={sportswear.items}
        locale={locale}
        productDict={dict.product}
      />

      {/* 9. Athletic Shoes Collection */}
      <CollectionSection
        title={locale === "ar" ? "الأحذية الرياضية" : "Athletic Shoes"}
        viewAllHref="/shop?category=athletic-shoes"
        viewAllLabel={dict.home.viewAll}
        products={athleticShoes.items}
        locale={locale}
        productDict={dict.product}
        mutedBg
      />

      {/* 10. Gym Equipment Collection */}
      <CollectionSection
        title={locale === "ar" ? "معدات الجيم" : "Gym Equipment"}
        viewAllHref="/shop?category=gym-equipment"
        viewAllLabel={dict.home.viewAll}
        products={gymEquipment.items}
        locale={locale}
        productDict={dict.product}
      />

      {/* 11. Sports Accessories Section */}
      <CollectionSection
        title={locale === "ar" ? "الإكسسوارات الرياضية" : "Sports Accessories"}
        viewAllHref="/shop?category=sports-accessories"
        viewAllLabel={dict.home.viewAll}
        products={accessories.items}
        locale={locale}
        productDict={dict.product}
        mutedBg
      />

      {/* 12. Sports Nutrition Section */}
      <CollectionSection
        title={locale === "ar" ? "المكملات الغذائية الرياضية" : "Sports Nutrition"}
        viewAllHref="/shop?category=sports-nutrition"
        viewAllLabel={dict.home.viewAll}
        products={nutrition.items}
        locale={locale}
        productDict={dict.product}
      />

      {/* 13. Why Choose SPORTIVA? */}
      <section className="border-t border-border bg-surface/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="mb-10 text-center text-2xl font-black text-charcoal sm:text-3xl">
            {dict.home.whyTitle}
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border bg-white p-6"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-charcoal text-lime">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 14. Customer Testimonials */}
      <section className="border-t border-border bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="mb-10 text-center text-2xl font-black text-charcoal sm:text-3xl">
            {locale === "ar" ? "آراء عملاء SPORTIVA" : "Trusted by Athletes"}
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-6"
              >
                <div>
                  <div className="mb-3 flex gap-1 text-charcoal">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-lime text-charcoal" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-charcoal">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-sm font-bold text-charcoal">{t.name}</p>
                  <p className="text-xs text-muted">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 15. Newsletter Subscription */}
      <NewsletterSection dict={dict.home} />
    </StorefrontShell>
  );
}