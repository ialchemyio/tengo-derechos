"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { Locale } from "@/lib/i18n";

// Cookie / storage notice banner.
//
// We do not run analytics, advertising pixels, or any third-party tracking.
// The only first-party storage we use is:
//   - service-worker cache (the offline guides themselves)
//   - localStorage / sessionStorage for "you dismissed this prompt" flags
//   - a year-long `td_lang` cookie that remembers a chosen language
//   - an httpOnly admin auth cookie that public visitors never see
//
// Under California CPRA + the FTC's transparency posture, even no-tracking
// sites benefit from an explicit disclosure with a link to the full Privacy
// page. So we ship a single notice-only banner with a Got-it button. There
// is no "Reject" button because there is nothing non-essential to reject —
// honest design beats theater. If we ever add analytics later, we will swap
// this for a real categorized consent UI.
//
// The banner is dismissible and the choice is remembered in localStorage
// under `td:cookie-notice` so it does not nag returning visitors.

const KEY = "td:cookie-notice";

const COPY: Record<
  Locale,
  { body: string; cta: string; privacy: string; terms: string; close: string }
> = {
  en: {
    body: "No tracking, no ads. We only store your language, the offline guides and notices you closed.",
    cta: "Got it",
    privacy: "Privacy",
    terms: "Terms",
    close: "Dismiss",
  },
  es: {
    body: "Sin rastreo ni publicidad. Solo guardamos tu idioma, las guías sin conexión y los avisos cerrados.",
    cta: "Entendido",
    privacy: "Privacidad",
    terms: "Términos",
    close: "Cerrar",
  },
};

const CHANGED = "td:cookie-notice-changed";
let dismissed = false;
function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}
function isUnseen() {
  if (dismissed) return false;
  try {
    return !localStorage.getItem(KEY);
  } catch {
    // localStorage blocked: don't show at all rather than nag on every page load.
    return false;
  }
}

export function CookieNotice({ locale }: { locale: Locale }) {
  const show = useSyncExternalStore(subscribe, isUnseen, () => false);

  if (!show) return null;
  const c = COPY[locale];
  const p = (path: string) => (locale === "es" ? `/es${path}` : path);
  const dismiss = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // ignore — banner just won't reappear this session
    }
    dismissed = true;
    window.dispatchEvent(new Event(CHANGED));
  };
  return (
    <div
      role="dialog"
      aria-label={locale === "es" ? "Aviso de cookies" : "Cookie notice"}
      className="cookie-notice fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white"
    >
      <div className="mx-auto flex max-w-[1288px] items-center justify-between gap-3 px-4 py-2.5 text-[13px] leading-snug text-zinc-800 sm:text-sm sm:px-6">
        <p className="flex-1">
          {c.body}{" "}
          <Link
            href={p("/about/privacy")}
            className="font-semibold text-[var(--brand-deep)] underline-offset-2 hover:underline"
          >
            {c.privacy}
          </Link>
          {" · "}
          <Link
            href={p("/terms")}
            className="font-semibold text-[var(--brand-deep)] underline-offset-2 hover:underline"
          >
            {c.terms}
          </Link>
          .
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex items-center justify-center rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-deep)] focus:outline-none focus:ring-4 focus:ring-[var(--brand)]/40"
          >
            {c.cta}
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label={c.close}
            className="hidden rounded-xl p-2 text-zinc-500 hover:bg-zinc-100 sm:block hover:text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[var(--brand)]/40"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
