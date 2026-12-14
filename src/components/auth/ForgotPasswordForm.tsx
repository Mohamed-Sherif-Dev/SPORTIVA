"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { forgotPasswordAction } from "@/actions/auth";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface ForgotPasswordFormProps {
  locale: Locale;
  dict: Dictionary["auth"];
}

export function ForgotPasswordForm({ locale, dict }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await forgotPasswordAction(email);
      if (!result.success) {
        setError(result.error ?? null);
        return;
      }
      setSent(true);
    });
  }

  if (sent) {
    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-800">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
        <p className="text-sm font-bold">
          {locale === "ar"
            ? "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني."
            : "A password reset link has been sent to your email."}
        </p>
        <Link href="/login" className="inline-block text-sm font-bold underline">
          {dict.submitLogin}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label={dict.email}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <Button type="submit" variant="primary" size="lg" fullWidth isLoading={isPending}>
        {dict.submitForgot}
      </Button>

      <p className="text-center text-sm text-muted">
        <Link href="/login" className="font-bold text-charcoal hover:underline">
          {dict.submitLogin}
        </Link>
      </p>
    </form>
  );
}