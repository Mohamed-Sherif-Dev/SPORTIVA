"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { Locale } from "@/lib/i18n/config";
import { updateProfileAction } from "@/actions/account";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface ProfileFormProps {
  locale: Locale;
  email: string;
  initialFullName: string;
  initialPhone: string;
}

export function ProfileForm({
  locale,
  email,
  initialFullName,
  initialPhone,
}: ProfileFormProps) {
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);

    startTransition(async () => {
      const res = await updateProfileAction({ fullName, phone });
      if (res.success) {
        setMessage({
          type: "success",
          text:
            locale === "ar"
              ? "تم تحديث بياناتك بنجاح."
              : "Profile updated successfully.",
        });
      } else {
        setMessage({
          type: "error",
          text: res.error ?? (locale === "ar" ? "حدث خطأ." : "Update failed."),
        });
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-white p-6 space-y-5"
    >
      <h1 className="text-2xl font-black text-charcoal">
        {locale === "ar" ? "الملف الشخصي" : "Profile Details"}
      </h1>

      <Input
        label={locale === "ar" ? "البريد الإلكتروني" : "Email"}
        type="email"
        value={email}
        disabled
      />

      <Input
        label={locale === "ar" ? "الاسم الكامل" : "Full Name"}
        type="text"
        required
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />

      <Input
        label={locale === "ar" ? "رقم الهاتف المصري" : "Egyptian Phone"}
        type="tel"
        placeholder="01012345678"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      {message && (
        <div
          className={`rounded-xl border p-3 text-xs font-semibold ${
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      <Button type="submit" variant="primary" size="md" isLoading={isPending}>
        {locale === "ar" ? "حفظ التغييرات" : "Save Changes"}
      </Button>
    </form>
  );
}