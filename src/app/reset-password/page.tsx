import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { requireUser } from "@/lib/supabase/auth";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
};

export default async function ResetPasswordPage() {
  const [{ locale }] = await Promise.all([
    getI18n(),
    requireUser("/login"),
  ]);

  return (
    <StorefrontShell>
      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 space-y-1.5 text-center">
            <h1 className="text-2xl font-black text-charcoal">
              {locale === "ar" ? "تعيين كلمة مرور جديدة" : "Set New Password"}
            </h1>
            <p className="text-sm text-muted">
              {locale === "ar"
                ? "أدخل كلمة مرور قوية لحماية حسابك."
                : "Choose a strong password for your account."}
            </p>
          </div>

          <ResetPasswordForm locale={locale} />
        </div>
      </div>
    </StorefrontShell>
  );
}