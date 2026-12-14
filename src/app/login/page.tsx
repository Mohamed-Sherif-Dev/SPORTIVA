import { Suspense } from "react";
import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function LoginPage() {
  const { dict } = await getI18n();

  return (
    <StorefrontShell>
      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 space-y-1.5 text-center">
            <h1 className="text-2xl font-black text-charcoal">
              {dict.auth.loginTitle}
            </h1>
            <p className="text-sm text-muted">{dict.auth.loginSub}</p>
          </div>

          <Suspense
            fallback={
              <div className="py-8 text-center text-sm text-muted">
                {dict.common.loading}
              </div>
            }
          >
            <LoginForm dict={dict.auth} />
          </Suspense>
        </div>
      </div>
    </StorefrontShell>
  );
}