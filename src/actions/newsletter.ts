"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getI18n } from "@/lib/i18n/server";

const newsletterSchema = z.object({
  email: z.string().trim().email(),
});

export async function subscribeNewsletterAction(email: string): Promise<{
  success: boolean;
  error?: string;
}> {
  const { locale, dict } = await getI18n();
  const parsed = newsletterSchema.safeParse({ email });

  if (!parsed.success) {
    return {
      success: false,
      error:
        locale === "ar"
          ? "يرجى إدخال بريد إلكتروني صحيح."
          : "Please enter a valid email address.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("newsletter_subscribers").insert({
    email: parsed.data.email.toLowerCase(),
    locale,
  });

  if (error) {
    // PostgreSQL unique_violation (already subscribed)
    if (error.code === "23505") {
      return { success: true };
    }
    return { success: false, error: dict.common.errorGeneric };
  }

  return { success: true };
}