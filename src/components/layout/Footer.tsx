import Link from "next/link";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface FooterProps {
  dict: Dictionary;
}

export function Footer({ dict }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xl font-black tracking-tight text-white"
            >
              <span className="inline-block h-3 w-3 rounded-sm bg-lime" />
              <span>SPORTIVA</span>
            </Link>
            <p className="text-sm leading-relaxed text-white/70">
              {dict.footer.about}
            </p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-lime">
              {dict.footer.shopLinks}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link
                  href="/shop"
                  className="hover:text-white transition-colors"
                >
                  {dict.nav.shop}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?sort=newest"
                  className="hover:text-white transition-colors"
                >
                  {dict.nav.newArrivals}
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?sort=popular"
                  className="hover:text-white transition-colors"
                >
                  {dict.nav.bestSellers}
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="hover:text-white transition-colors"
                >
                  {dict.nav.cart}
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-lime">
              {dict.footer.supportLinks}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link
                  href="/account"
                  className="hover:text-white transition-colors"
                >
                  {dict.nav.account}
                </Link>
              </li>
              <li>
                <Link
                  href="/account/orders"
                  className="hover:text-white transition-colors"
                >
                  {dict.checkout.orderSummary}
                </Link>
              </li>
              <li>
                <span className="text-white/60">
                  {dict.footer.shippingPolicy}
                </span>
              </li>
              <li>
                <span className="text-white/60">
                  {dict.footer.returnPolicy}
                </span>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-lime">
              {dict.footer.legalLinks}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <span className="text-white/60">
                  {dict.footer.privacyPolicy}
                </span>
              </li>
              <li>
                <span className="text-white/60">{dict.footer.terms}</span>
              </li>
              <li>
                <span className="text-white/60">{dict.footer.contactUs}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 sm:flex-row">
          <p>
            © {year} SPORTIVA. {dict.footer.rights}.
          </p>
          <p className="font-medium text-white/60">{dict.brand.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
