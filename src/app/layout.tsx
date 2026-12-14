import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cairo, Inter } from "next/font/google";
import { getI18n } from "@/lib/i18n/server";
import { QueryProvider } from "@/components/providers/QueryProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SPORTIVA | Performance Sportswear, Footwear & Gym Gear",
    template: "%s | SPORTIVA",
  },
  description:
    "Premium athletic apparel, running footwear, gym equipment, and sports nutrition delivered across Egypt.",
  openGraph: {
    title: "SPORTIVA | Performance Sportswear & Gym Gear",
    description:
      "Engineered for power. Built for every rep. Shop authentic sports gear in Egypt.",
    type: "website",
    locale: "ar_EG",
    alternateLocale: ["en_US"],
    siteName: "SPORTIVA",
  },
};

interface RootLayoutProps {
  children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const { locale, dir } = await getI18n();

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${inter.variable} ${cairo.variable}`}
    >
      <body className="min-h-screen bg-white text-charcoal antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}