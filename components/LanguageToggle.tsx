"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";

// Set the per-visitor language preference so proxy.ts stops redirecting
// them to /es on future visits to the apex. One-year max-age; SameSite=Lax
// so it survives normal navigation but doesn't leak cross-site.
function setLangCookie(lang: "en" | "es") {
  try {
    document.cookie = `td_lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // ignore — cookies blocked; user just gets the apex redirect again
  }
}

export function LanguageToggle() {
  const pathname = usePathname() || "/";
  const isEs = pathname === "/es" || pathname.startsWith("/es/");
  const target = isEs
    ? pathname.replace(/^\/es(\/|$)/, "/")
    : pathname === "/"
      ? "/es"
      : `/es${pathname}`;
  const targetLang: "en" | "es" = isEs ? "en" : "es";
  return (
    <Link
      href={target}
      onClick={() => setLangCookie(targetLang)}
      className="lang-toggle inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-white/70 px-3 py-1.5 text-sm font-medium text-[var(--accent)] backdrop-blur transition hover:bg-white hover:border-[var(--accent)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
      aria-label={isEs ? "Switch to English" : "Cambiar a Español"}
    >
      <Languages className="hidden h-4 w-4 min-[385px]:block" aria-hidden />
      {isEs ? "English" : "Español"}
    </Link>
  );
}
