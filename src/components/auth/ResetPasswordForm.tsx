"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { resetPasswordAction } from "@/actions/auth";
import type { Locale } from "@/lib/i18n/config";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface ResetPasswordFormProps {
  locale: Locale;
}

export function ResetPasswordForm({ locale }: ResetPasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError(
        locale === "ar"
          ? "كلمتا المرور غير متطابقتين."
          : "Passwords do not match."
      );
      return;
    }

    startTransition(async () => {
      const res = await resetPasswordAction(password);
      if (!res.success) {
        setError(res.error ?? null);
        return;
      }

      setDone(true);
      setTimeout(() => {
        router.push("/account");
        router.refresh();
      }, 1500);
    });
  }

  if (done) {
    return (
      <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center text-emerald-800">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
        <p className="text-sm font-bold">
          {locale === "ar"
            ? "تم تحديث كلمة المرور بنجاح! جاري تحويلك لحسابك..."
            : "Password updated! Redirecting to your account..."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label={locale === "ar" ? "كلمة المرور الجديدة" : "New Password"}
        type="password"
        required
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <Input
        label={locale === "ar" ? "تأكيد كلمة المرور" : "Confirm Password"}
        type="password"
        required
        minLength={8}
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <Button type="submit" variant="primary" size="lg" fullWidth isLoading={isPending}>
        {locale === "ar" ? "حفظ كلمة المرور الجديدة" : "Update Password"}
      </Button>
    </form>
  );
}