import Link from "next/link";
import { Heart } from "lucide-react";
import { LanguageToggle } from "./LanguageToggle";
import { BrandMark } from "./icons/BrandMark";
import { dict, type Locale } from "@/lib/i18n";

export function SiteHeader({ locale, wide = false }: { locale: Locale; wide?: boolean }) {
  const t = dict[locale];
  const home = locale === "es" ? "/es" : "/";
  const donateHref = locale === "es" ? "/es/donate" : "/donate";
  return (
    <header className="site-header sticky top-0 z-30 border-b border-[var(--hairline)] bg-[color:var(--background)]/95 backdrop-blur">
      <div className={`mx-auto flex items-center justify-between py-3 ${wide ? "max-w-[1288px] px-4 sm:px-6" : "max-w-5xl px-4"}`}>
        <Link
          href={home}
          className="group flex items-center gap-2 whitespace-nowrap font-semibold sm:gap-2.5 text-zinc-900"
        >
          <BrandMark
            size={36}
            className="transition group-hover:scale-105"
            title=""
          />
          <span className="site-header__name font-display text-base font-extrabold min-[385px]:text-lg text-[var(--accent)] sm:text-xl">
            Tengo Derechos
          </span>
        </Link>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href={donateHref}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--donate)] px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--donate-deep)]"
          >
            <Heart
              className="heartbeat hidden h-3.5 w-3.5 fill-white min-[340px]:block"
              aria-hidden
            />
            {t.donate}
          </Link>
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}
