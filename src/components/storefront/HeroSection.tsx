"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface HeroSectionProps {
  locale: Locale;
  dict: Dictionary["hero"];
}

export function HeroSection({ locale, dict }: HeroSectionProps) {
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section className="relative overflow-hidden bg-charcoal text-white">
      {/* Animated Luxury Background Image (Ken Burns effect) */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 1.04 }}
        animate={{ scale: [1.04, 1.1, 1.04] }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute inset-0"
      >
        <Image
          src="/images/hero-sportiva.jpg"
          alt="SPORTIVA Performance Studio"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-70"
        />
      </motion.div>

      {/* Directional Contrast Overlay (adapts to RTL / LTR) */}
      <div
        aria-hidden="true"
        className={
          locale === "ar"
            ? "absolute inset-0 bg-gradient-to-l from-charcoal/95 via-charcoal/75 to-charcoal/30"
            : "absolute inset-0 bg-gradient-to-r from-charcoal/95 via-charcoal/75 to-charcoal/30"
        }
      />

      {/* Subtle Ambient Lime Glow */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 start-1/3 h-80 w-80 rounded-full bg-lime/20 blur-3xl"
      />

      {/* Foreground Content */}
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="max-w-3xl space-y-6"
        >
          <span className="inline-block rounded-full border border-lime/40 bg-lime/15 px-3.5 py-1 text-xs font-bold tracking-wider text-lime backdrop-blur-sm">
            {dict.eyebrow}
          </span>

          <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            {dict.title}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            {dict.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/shop"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-lime px-7 text-sm font-bold text-charcoal transition-transform duration-150 hover:scale-[1.02] hover:bg-lime-hover"
            >
              <span>{dict.primaryCta}</span>
              <ArrowIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/shop?sort=popular"
              className="inline-flex h-12 items-center rounded-xl border border-white/25 bg-white/5 px-7 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
            >
              {dict.secondaryCta}
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-8 sm:max-w-lg">
            <div>
              <p className="text-2xl font-black text-lime">
                {dict.stat1Value}
              </p>
              <p className="mt-1 text-xs text-white/70">{dict.stat1Label}</p>
            </div>
            <div>
              <p className="text-2xl font-black text-lime">
                {dict.stat2Value}
              </p>
              <p className="mt-1 text-xs text-white/70">{dict.stat2Label}</p>
            </div>
            <div>
              <p className="text-2xl font-black text-lime">
                {dict.stat3Value}
              </p>
              <p className="mt-1 text-xs text-white/70">{dict.stat3Label}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}