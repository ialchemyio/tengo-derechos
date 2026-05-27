"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { Locale } from "@/lib/i18n";

// Cookie / storage notice banner.
//
// We do not run analytics, advertising pixels, or any third-party tracking.
// The only first-party storage we use is:
//   - service-worker cache (the offline guides themselves)
//   - localStorage / sessionStorage for "you dismissed this prompt" flags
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
    body: "We use no third-party analytics, advertising, or tracking pixels. We use only essential first-party storage (offline cache, dismiss flags, admin sign-in).",
    cta: "Got it",
    privacy: "Privacy",
    terms: "Terms",
    close: "Dismiss",
  },
  es: {
    body: "No usamos análisis de terceros, publicidad ni píxeles de rastreo. Solo usamos almacenamiento esencial de primera parte (caché sin conexión, marcas de descarte, inicio de sesión de admins).",
    cta: "Entendido",
    privacy: "Privacidad",
    terms: "Términos",
    close: "Cerrar",
  },
};

export function CookieNotice({ locale }: { locale: Locale }) {
  const [show, show_] = useState(false);
  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) show_(true);
    } catch {
      // localStorage blocked (Safari private mode, etc.) — don't show at all
      // rather than nagging on every page load.
    }
  }, []);

  if (!show) return null;
  const c = COPY[locale];
  const p = (path: string) => (locale === "es" ? `/es${path}` : path);
  const dismiss = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // ignore — banner just won't reappear this session
    }
    show_(false);
  };
  return (
    <div
      role="dialog"
      aria-label={locale === "es" ? "Aviso de cookies" : "Cookie notice"}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 text-sm text-zinc-800 sm:flex-row sm:items-center sm:justify-between">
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
            className="rounded-xl p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[var(--brand)]/40"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
