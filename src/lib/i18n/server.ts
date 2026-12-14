import { cookies } from "next/headers";
import {
  defaultLocale,
  getDirection,
  isValidLocale,
  type Direction,
  type Locale,
} from "./config";
import { dictionaries, type Dictionary } from "./dictionaries";

export const LOCALE_COOKIE_NAME = "sportiva_locale";

export async function getI18n(): Promise<{
  locale: Locale;
  dir: Direction;
  dict: Dictionary;
}> {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const locale: Locale =
    rawLocale && isValidLocale(rawLocale) ? rawLocale : defaultLocale;

  return {
    locale,
    dir: getDirection(locale),
    dict: dictionaries[locale],
  };
}