import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { AccountShell } from "@/components/account/AccountShell";
import { ProfileForm } from "@/components/account/ProfileForm";

export const metadata: Metadata = {
  title: "My Account",
};

export default async function AccountPage() {
  const [{ locale }, user] = await Promise.all([
    getI18n(),
    requireUser("/login"),
  ]);

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, phone")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <StorefrontShell>
      <AccountShell locale={locale}>
        <ProfileForm
          locale={locale}
          email={profile?.email ?? user.email ?? ""}
          initialFullName={profile?.full_name ?? ""}
          initialPhone={profile?.phone ?? ""}
        />
      </AccountShell>
    </StorefrontShell>
  );
}