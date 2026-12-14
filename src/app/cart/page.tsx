import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { CartPageClient } from "@/components/storefront/CartPageClient";

export const metadata: Metadata = {
  title: "Shopping Cart",
};

export default async function CartPage() {
  const { locale, dict } = await getI18n();

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-black tracking-tight text-charcoal">
          {dict.cart.title}
        </h1>
        <CartPageClient locale={locale} dict={dict.cart} />
      </div>
    </StorefrontShell>
  );
}