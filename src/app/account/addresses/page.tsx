import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { AccountShell } from "@/components/account/AccountShell";
import { AddressesClient } from "@/components/account/AddressesClient";

export const metadata: Metadata = {
  title: "Saved Addresses",
};

export default async function AccountAddressesPage() {
  const [{ locale }, user] = await Promise.all([
    getI18n(),
    requireUser("/login"),
  ]);

  const supabase = await createClient();
  const { data: addresses } = await supabase
    .from("addresses")
    .select(
      "id, label, recipient_name, phone, governorate, city, street_address, is_default"
    )
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <StorefrontShell>
      <AccountShell locale={locale}>
        <AddressesClient locale={locale} addresses={addresses ?? []} />
      </AccountShell>
    </StorefrontShell>
  );
}