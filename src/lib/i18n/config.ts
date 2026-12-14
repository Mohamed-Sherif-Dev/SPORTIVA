export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";

export type Direction = "rtl" | "ltr";

export function isValidLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDirection(locale: Locale): Direction {
  return locale === "ar" ? "rtl" : "ltr";
}

export const currencies = {
  EGP: {
    code: "EGP",
    symbolAr: "ج.م",
    symbolEn: "EGP",
    numberLocaleAr: "ar-EG",
    numberLocaleEn: "en-EG",
  },
  SAR: {
    code: "SAR",
    symbolAr: "ر.س",
    symbolEn: "SAR",
    numberLocaleAr: "ar-SA",
    numberLocaleEn: "en-SA",
  },
} as const;

export type CurrencyCode = keyof typeof currencies;
export const defaultCurrency: CurrencyCode = "EGP";

export function formatPrice(
  amount: number,
  locale: Locale = defaultLocale,
  currency: CurrencyCode = defaultCurrency
): string {
  const config = currencies[currency];
  const numberLocale =
    locale === "ar" ? config.numberLocaleAr : config.numberLocaleEn;

  const formattedNumber = new Intl.NumberFormat(numberLocale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);

  const symbol = locale === "ar" ? config.symbolAr : config.symbolEn;
  return locale === "ar" ? `${formattedNumber} ${symbol}` : `${symbol} ${formattedNumber}`;
}