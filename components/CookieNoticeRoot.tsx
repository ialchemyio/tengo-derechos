"use client";

import { useEffect, useState } from "react";
import { CookieNotice } from "./CookieNotice";
import type { Locale } from "@/lib/i18n";

// Thin client wrapper that picks the locale off the URL pathname so the
// banner can live in the root layout (which doesn't know whether the
// current route is /es/... or /...). We re-evaluate on every render and
// on history navigation so client-side route changes flip the locale too.
export function CookieNoticeRoot() {
  const [locale, setLocale] = useState<Locale>("en");
  useEffect(() => {
    const sync = () => {
      const p = window.location.pathname;
      setLocale(p === "/es" || p.startsWith("/es/") ? "es" : "en");
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  return <CookieNotice locale={locale} />;
}
