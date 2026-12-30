import Link from "next/link";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { TrustBanner } from "./TrustBanner";
import { dict, type Locale } from "@/lib/i18n";

// Links checked 2026-12-30. AILA states its site is not a referral service, so don't call it one.
const directories: { name: string; desc: { en: string; es: string }; url: string }[] = [
  {
    name: "Legal Services Corporation (LSC)",
    desc: {
      en: "Find free legal aid near you, for people with low incomes.",
      es: "Encuentra ayuda legal gratuita cerca de ti, para personas de bajos ingresos.",
    },
    url: "https://www.lsc.gov/about-lsc/what-legal-aid/i-need-legal-help",
  },
  {
    name: "AILA Immigration Lawyer Search",
    desc: {
      en: "Search for an immigration lawyer by city, state, ZIP code or language. From the American Immigration Lawyers Association.",
      es: "Busca abogados de inmigración por ciudad, estado, código postal o idioma. De la Asociación Americana de Abogados de Inmigración (AILA).",
    },
    url: "https://www.ailalawyer.com/",
  },
  {
    name: "Catholic Legal Immigration Network (CLINIC)",
    desc: {
      en: "Directory of local nonprofit offices that help with immigration cases, with addresses and phone numbers.",
      es: "Directorio de oficinas locales sin fines de lucro que ayudan con casos de inmigración, con direcciones y teléfonos.",
    },
    url: "https://www.cliniclegal.org/find-legal-help/affiliates/directory",
  },
];

export function LawyersView({ locale }: { locale: Locale }) {
  const t = dict[locale];
  return (
    <>
      <SiteHeader locale={locale} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <h1 className="text-3xl font-extrabold text-zinc-900 sm:text-4xl">
          {t.lawyersTitle}
        </h1>
        <p className="mt-2 text-zinc-700">{t.lawyersIntro}</p>
        <ul className="mt-6 space-y-3">
          {directories.map((p) => (
            <li key={p.name} className="rounded-2xl bg-white p-5 ring-1 ring-zinc-200">
              <div className="text-lg font-bold text-zinc-900">{p.name}</div>
              <p className="mt-1 text-sm text-zinc-600">{p.desc[locale]}</p>
              <Link
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm font-semibold text-[var(--brand-deep)] hover:underline"
              >
                {t.visit} →
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <TrustBanner locale={locale} />
          <p className="mt-2 text-xs text-zinc-500">{t.lawyersDisclaimer}</p>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
