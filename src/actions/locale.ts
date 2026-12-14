"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { isValidLocale, type Locale } from "@/lib/i18n/config";
import { LOCALE_COOKIE_NAME } from "@/lib/i18n/server";
import { createClient } from "@/lib/supabase/server";

export async function setLocaleAction(nextLocale: string): Promise<{
  success: boolean;
  locale?: Locale;
}> {
  if (!isValidLocale(nextLocale)) {
    return { success: false };
  }

  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE_NAME, nextLocale, {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });

  // Sync preferred locale to user profile if authenticated
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await supabase
      .from("profiles")
      .update({ preferred_locale: nextLocale })
      .eq("id", user.id);
  }

  revalidatePath("/", "layout");

  return { success: true, locale: nextLocale };
}