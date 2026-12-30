import type { Metadata } from "next";
import type { Locale } from "./i18n";
import type { EmergencyGuide } from "./content";
import type { RightsTopic } from "./rights";

// Use `||` (not `??`) so an empty-string env var falls through to the
// canonical default. Docker `ARG NEXT_PUBLIC_SITE_URL` without a `--build-arg`
// produces an empty string, which is truthy through `??` and would cause
// `new URL("")` to throw inside baseMetadata.metadataBase at build time.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://tengoderechos.org";
export const orgName = "Tengo Derechos";

const ogImage = `${siteUrl}/api/og`;

export const baseMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Tengo Derechos | Bilingual Emergency Rights for Immigrant Families",
    template: "%s · Tengo Derechos",
  },
  description:
    "Tus derechos. Tu familia. Tu protección. Bilingual (English + Spanish) step-by-step rights guides for ICE encounters, police stops, Border Patrol, and medical care without insurance.",
  applicationName: orgName,
  keywords: [
    "know your rights",
    "conoce tus derechos",
    "ICE",
    "immigrant rights",
    "derechos inmigrantes",
    "police stop",
    "border patrol",
    "emergency rights",
    "EMTALA",
    "tarjetas rojas",
    "red cards",
  ],
  authors: [{ name: "Tengo Derechos", url: siteUrl }],
  creator: orgName,
  publisher: orgName,
  category: "civic",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    title: "Tengo Derechos",
    description:
      "Tus derechos. Tu familia. Tu protección. Bilingual emergency rights and resource hub.",
    url: siteUrl,
    siteName: orgName,
    locale: "es_US",
    alternateLocale: ["en_US"],
    images: [
      { url: ogImage, width: 1200, height: 630, alt: "Tengo Derechos" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tengo Derechos",
    description: "Bilingual emergency rights and resource hub.",
    images: [ogImage],
  },
  // No `alternates` here on purpose: pages inherit whatever this sets, and a
  // canonical of "/" told Google that every page was a copy of the home page.
  // Each page sets its own with languageAlternates() or pageMetadata().
  // Search-engine ownership verification. Codes come from env so Coolify
  // can paste them in without a redeploy of code. Each is optional and the
  // tag is only emitted when the env var is set.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: {
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : {}),
      ...(process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION
        ? { "yandex-verification": process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION }
        : {}),
    },
  },
};

/** What an invitation looks like in WhatsApp: the square, in the reader's language. */
export function homeCard(locale: Locale): Metadata {
  const es = locale === "es";
  const title = es ? "Pasa, estás en tu casa" : "Come in, you are welcome here";
  const description = es
    ? "Qué hacer y qué decir, paso por paso. Gratis, en español e inglés."
    : "What to do and what to say, step by step. Free, in English and Spanish.";
  const images = [{ url: `${siteUrl}/photos/plaza-card-${locale}.jpg`, width: 1200, height: 630, alt: es ? "Una plaza al amanecer frente a una casa con la puerta abierta" : "A small square at sunrise in front of a house with its door open" }];
  return {
    openGraph: { type: "website", title, description, url: es ? `${siteUrl}/es` : siteUrl, siteName: orgName, locale: es ? "es_US" : "en_US", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/**
 * Everything a page tells browsers, search engines and share previews about itself. Without its own `openGraph`, a page
 * shared on WhatsApp shows the home page's title and link; `node scripts/check-canonicals.mjs` checks both.
 */
export function pageMetadata({ title, description, path, robots }: {
  title: string;
  description?: string;
  path: string;
  robots?: Metadata["robots"];
}): Metadata {
  const es = /^\/es(\/|$)/.test(path);
  const about = description ?? (es
    ? "Tus derechos, paso por paso. Gratis, en español e inglés."
    : "Your rights, step by step. Free, in English and Spanish.");
  const image = `${siteUrl}/api/og?${new URLSearchParams({ title, subtitle: about, locale: es ? "es" : "en" })}`;
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    title,
    description: about,
    ...(robots ? { robots } : {}),
    alternates: languageAlternates(path),
    openGraph: { type: "article", title, description: about, url: `${siteUrl}${path}`, siteName: orgName, locale: es ? "es_US" : "en_US", images },
    twitter: { card: "summary_large_image", title, description: about, images },
  };
}

/**
 * Canonical URL and language versions for the page at `path` ("/prepare" or "/es/prepare"). Every indexable page needs
 * this; `node scripts/check-canonicals.mjs` checks them all.
 */
export function languageAlternates(path: string) {
  const enPath = path.replace(/^\/es(?=\/|$)/, "") || "/";
  const en = `${siteUrl}${enPath}`;
  const es = `${siteUrl}/es${enPath === "/" ? "" : enPath}`;
  return {
    canonical: `${siteUrl}${path}`,
    // Spanish-first: visitors whose language is unknown get the Spanish version, matching the redirect in proxy.ts.
    languages: { en, es, "x-default": es },
  };
}

// -------- JSON-LD --------

export const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: orgName,
  url: siteUrl,
  logo: `${siteUrl}/icons/icon-512.png`,
  description:
    "Bilingual emergency rights and resource information for immigrant families.",
  inLanguage: ["es", "en"],
  sameAs: [],
  knowsLanguage: ["es", "en"],
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: orgName,
  url: siteUrl,
  inLanguage: ["es", "en"],
  potentialAction: {
    "@type": "SearchAction",
    target: `${siteUrl}/resources?city={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export function howToJsonLd(guide: EmergencyGuide, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: guide.title[locale],
    description: guide.intro[locale],
    inLanguage: locale === "es" ? "es" : "en",
    totalTime: "PT5M",
    step: guide.steps.map((step, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: step.command[locale],
      text: [
        step.detail[locale],
        step.say ? `${locale === "es" ? "Qué decir" : "What to say"}: "${step.say[locale]}"` : null,
        step.doNot ? `${locale === "es" ? "Qué no hacer" : "What not to do"}: ${step.doNot[locale]}` : null,
      ]
        .filter(Boolean)
        .join(" "),
    })),
  };
}

// Speakable: tells voice assistants (Google Assistant, Alexa-via-Bixby, etc.)
// which parts of the page are safe to read aloud verbatim. Critical for our
// audience — people whose hands may be occupied, who may be driving, or who
// rely on screen readers and voice UIs during an actual emergency.
// CSS selectors point at the headline + step commands inside our views.
export function speakableJsonLd(url: string, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url,
    inLanguage: locale === "es" ? "es" : "en",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "[data-speakable]"],
    },
  };
}

export function articleJsonLd(topic: RightsTopic, locale: Locale, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: topic.title[locale],
    description: topic.intro[locale],
    inLanguage: locale === "es" ? "es" : "en",
    url,
    author: { "@type": "Organization", name: orgName, url: siteUrl },
    publisher: {
      "@type": "Organization",
      name: orgName,
      logo: { "@type": "ImageObject", url: `${siteUrl}/icons/icon-512.png` },
    },
    dateModified: topic.lastUpdated,
    isAccessibleForFree: true,
    isPartOf: {
      "@type": "WebSite",
      name: orgName,
      url: siteUrl,
    },
  };
}

export function faqJsonLd(
  items: { question: string; answer: string }[],
  locale: Locale
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale === "es" ? "es" : "en",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.question,
      acceptedAnswer: { "@type": "Answer", text: it.answer },
    })),
  };
}

export function breadcrumbJsonLd(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

export function donateActionJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "DonateAction",
    name: locale === "es" ? "Donar a Tengo Derechos" : "Donate to Tengo Derechos",
    description:
      locale === "es"
        ? "Apoya guías bilingües de emergencia y recursos para familias inmigrantes."
        : "Support bilingual emergency guides and resources for immigrant families.",
    recipient: orgJsonLd,
    inLanguage: locale === "es" ? "es" : "en",
  };
}
