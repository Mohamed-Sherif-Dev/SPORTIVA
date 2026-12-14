import { Suspense } from "react";
import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { getCurrentUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { CheckoutClient } from "@/components/storefront/CheckoutClient";
import type { CheckoutFormValues } from "@/lib/validations/checkout";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const [{ locale, dict }, user] = await Promise.all([
    getI18n(),
    getCurrentUser(),
  ]);

  let initialValues: Partial<CheckoutFormValues> | undefined;

  if (user) {
    const supabase = await createClient();
    const [{ data: profile }, { data: defaultAddress }] = await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, email, phone")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("addresses")
        .select("recipient_name, phone, governorate, city, street_address")
        .eq("user_id", user.id)
        .eq("is_default", true)
        .maybeSingle(),
    ]);

    initialValues = {
      shippingName:
        defaultAddress?.recipient_name ?? profile?.full_name ?? "",
      shippingPhone: defaultAddress?.phone ?? profile?.phone ?? "",
      shippingEmail: profile?.email ?? user.email ?? "",
      shippingGovernorate: defaultAddress?.governorate ?? "Cairo",
      shippingCity: defaultAddress?.city ?? "",
      shippingAddress: defaultAddress?.street_address ?? "",
    };
  }

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-black tracking-tight text-charcoal">
          {dict.checkout.title}
        </h1>
        <Suspense
          fallback={
            <div className="py-20 text-center text-sm text-muted">
              {dict.common.loading}
            </div>
          }
        >
          <CheckoutClient
            locale={locale}
            dict={dict.checkout}
            cartDict={dict.cart}
            initialValues={initialValues}
          />
        </Suspense>
      </div>
    </StorefrontShell>
  );
}