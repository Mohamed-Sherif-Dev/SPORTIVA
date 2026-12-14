"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { registerAction } from "@/actions/auth";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface RegisterFormProps {
  locale: Locale;
  dict: Dictionary["auth"];
}

export function RegisterForm({ locale, dict }: RegisterFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await registerAction({ fullName, email, password });
      if (!result.success) {
        setError(result.error ?? null);
        return;
      }

      if (result.needsConfirmation) {
        setNeedsConfirmation(true);
        return;
      }

      router.push("/account");
      router.refresh();
    });
  }

  if (needsConfirmation) {
    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-800">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
        <p className="text-sm font-bold">
          {locale === "ar"
            ? "تم إنشاء حسابك! يرجى فحص بريدك الإلكتروني لتأكيد الحساب ثم تسجيل الدخول."
            : "Account created! Please check your email to confirm your account."}
        </p>
        <Link
          href="/login"
          className="inline-block text-sm font-bold underline"
        >
          {dict.submitLogin}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label={dict.fullName}
        type="text"
        required
        autoComplete="name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />

      <Input
        label={dict.email}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <Input
        label={dict.password}
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <Button
        type="submit"
        variant="accent"
        size="lg"
        fullWidth
        isLoading={isPending}
      >
        {dict.submitRegister}
      </Button>

      <p className="text-center text-sm text-muted">
        {dict.haveAccount}{" "}
        <Link href="/login" className="font-bold text-charcoal hover:underline">
          {dict.submitLogin}
        </Link>
      </p>
    </form>
  );
}