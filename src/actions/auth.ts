"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getI18n } from "@/lib/i18n/server";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8).max(72),
});

const forgotSchema = z.object({
  email: z.string().trim().email(),
});

const resetSchema = z.object({
  password: z.string().min(8).max(72),
});

export async function loginAction(input: {
  email: string;
  password: string;
}): Promise<{ success: boolean; error?: string }> {
  const { locale } = await getI18n();
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        locale === "ar"
          ? "يرجى إدخال بريد إلكتروني وكلمة مرور صحيحة."
          : "Please enter a valid email and password.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email.toLowerCase(),
    password: parsed.data.password,
  });

  if (error) {
    return {
      success: false,
      error:
        locale === "ar"
          ? "بيانات الدخول غير صحيحة."
          : "Invalid email or password.",
    };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function registerAction(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{ success: boolean; needsConfirmation?: boolean; error?: string }> {
  const { locale } = await getI18n();
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        locale === "ar"
          ? "يرجى إدخال الاسم والبريد وكلمة مرور لا تقل عن 8 أحرف."
          : "Please enter your name, a valid email, and a password of at least 8 characters.",
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email.toLowerCase(),
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${siteUrl}/auth/callback`,
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return {
    success: true,
    needsConfirmation: !data.session,
  };
}

export async function forgotPasswordAction(email: string): Promise<{
  success: boolean;
  error?: string;
}> {
  const { locale } = await getI18n();
  const parsed = forgotSchema.safeParse({ email });

  if (!parsed.success) {
    return {
      success: false,
      error:
        locale === "ar"
          ? "يرجى إدخال بريد إلكتروني صحيح."
          : "Please enter a valid email address.",
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email.toLowerCase(),
    {
      redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
    }
  );

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

export async function resetPasswordAction(password: string): Promise<{
  success: boolean;
  error?: string;
}> {
  const { locale } = await getI18n();
  const parsed = resetSchema.safeParse({ password });

  if (!parsed.success) {
    return {
      success: false,
      error:
        locale === "ar"
          ? "يجب أن تكون كلمة المرور 8 أحرف على الأقل."
          : "Password must be at least 8 characters.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: true };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}