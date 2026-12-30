import type { CSSProperties } from "react";
import Link from "next/link";
import { Phone, Save, ArrowLeft } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { dict } from "@/lib/i18n";
import type { EmergencyGuide } from "@/lib/content";
import { pick } from "@/lib/content";
import { getEffectiveReview } from "@/lib/attestations";
import { howToJsonLd, breadcrumbJsonLd, speakableJsonLd, siteUrl } from "@/lib/seo";
import { PAINT } from "@/lib/space";
import { getNarration } from "@/lib/audio";
import { Photo, PhotoNote } from "./Photo";
import { ReadAloud } from "./ReadAloud";
import { StepFlow } from "./StepFlow";
import { TrustBanner } from "./TrustBanner";
import { SourcesList } from "./SourcesList";
import { QuickExitButton } from "./QuickExitButton";
import { LanguageToggle } from "./LanguageToggle";
import { PrintButton } from "./PrintButton";
import { ReviewBadge } from "./ReviewBadge";
import { ShareWhatsAppButton } from "./ShareWhatsAppButton";
import { SharePrompt } from "./SharePrompt";

export async function EmergencyGuideView({
  guide,
  locale,
}: {
  guide: EmergencyGuide;
  locale: Locale;
}) {
  const t = dict[locale];
  const paint = PAINT[guide.slug] ?? PAINT["ice-at-door"];
  const review = await getEffectiveReview(guide.slug, guide);
  const emergencyHref = locale === "es" ? "/es/emergency" : "/emergency";
  const resourcesHref = locale === "es" ? "/es/resources" : "/resources";
  const pageUrl = `${siteUrl}${emergencyHref}/${guide.slug}`;
  const howTo = howToJsonLd(guide, locale);
  const speakable = speakableJsonLd(pageUrl, locale);
  const breadcrumbs = breadcrumbJsonLd([
    { name: locale === "es" ? "Inicio" : "Home", url: siteUrl + (locale === "es" ? "/es" : "/") },
    { name: locale === "es" ? "Emergencia" : "Emergency", url: siteUrl + emergencyHref },
    { name: guide.title[locale], url: pageUrl },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(speakable) }}
      />
      <QuickExitButton label={t.quickExit} />
      <main className="w-full" style={{ "--wall": paint.wall, "--ink": paint.ink } as CSSProperties}>
      <div className={`guide-top guide-top--${guide.slug}`}>
        <Photo name={guide.slug} sizes="(max-width: 768px) 100vw, 52vw" />
        {/* The right of this row stays clear for the fixed Quick Exit button. */}
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-4 pr-40 no-print">
          <Link
            href={emergencyHref}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-white/90 px-2.5 text-sm font-medium text-[var(--accent)] hover:bg-white sm:px-3"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            <span className="max-sm:sr-only">{t.backEmergency}</span>
          </Link>
          <LanguageToggle />
        </div>
        <div className="mx-auto max-w-5xl px-4 pb-7 pt-20 md:pb-14 md:pt-16">
          <div className="md:max-w-[52%]">
            <h1 className="font-display text-4xl font-extrabold leading-[.98] tracking-tight sm:text-6xl">
              {pick(locale, guide.title)}
            </h1>
            <p className="mt-3 text-base font-medium sm:text-lg">{pick(locale, guide.intro)}</p>
            <p className="mt-3"><ReviewBadge reviewed={review.reviewed} locale={locale} /></p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 no-print">
          <ReadAloud clips={getNarration("guide", guide.slug, guide.steps.length, locale)} locale={locale} anchor="paso" />
          <ShareWhatsAppButton url={pageUrl} locale={locale} size="sm" />
        </div>

        <StepFlow
          steps={guide.steps}
          locale={locale}
          labels={{ say: t.sayThis, doNot: t.doNotDo, listen: t.listen }}
          guideSlug={guide.slug}
        />

        <div className="mt-8 no-print">
          <SharePrompt
            url={pageUrl}
            locale={locale}
            storageKey={`td-share-prompt-${guide.slug}`}
          />
        </div>

        <div className="mt-4 flex justify-center no-print">
          <Link
            href={locale === "es" ? "/es/prepare" : "/prepare"}
            className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--accent)]/90 hover:shadow-md"
          >
            {locale === "es"
              ? "Haz un plan familiar de emergencia"
              : "Make a family emergency plan"}
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <a
            href="tel:211"
            className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--brand)] px-4 py-3 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--brand-deep)] hover:shadow-md"
          >
            <Phone className="h-5 w-5" aria-hidden />
            {t.callLawyer}
          </a>
          <PrintButton label={t.print} />
          <button
            type="button"
            disabled
            title="Coming soon"
            className="flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-semibold text-zinc-500 ring-1 ring-[var(--hairline)] no-print"
          >
            <Save className="h-5 w-5" aria-hidden />
            {t.saveOffline}
          </button>
        </div>

        <div className="mt-8">
          <TrustBanner locale={locale} review={review} />
        </div>

        <div className="mt-6">
          <SourcesList locale={locale} sources={guide.sourceLinks} />
        </div>

        <div className="mt-6 text-sm">
          <Link
            href={resourcesHref}
            className="font-semibold text-[var(--brand-deep)] hover:underline"
          >
            {t.seeResourcesNearby}
          </Link>
        </div>
        <div className="mt-6"><PhotoNote locale={locale} /></div>
      </div>
      </main>
    </>
  );
}
