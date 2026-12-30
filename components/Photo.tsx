import type { Locale } from "@/lib/i18n";
import "./photos.css";

/** A picture from public/photos. Decorative: the words beside it always say the same thing.
    Always lazy: an eager one is fetched early by every page that links here. */
export function Photo({ name, sizes, widths = [560, 1000] }: { name: string; sizes: string; widths?: number[] }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed; nothing for the optimizer to do
    <img src={`/photos/${name}-${widths[0]}.webp`} srcSet={widths.map((w) => `/photos/${name}-${w}.webp ${w}w`).join(", ")} sizes={sizes} alt="" loading="lazy" decoding="async" />
  );
}

export function PhotoNote({ locale }: { locale: Locale }) {
  return (
    <p className="text-sm text-[var(--muted)] no-print">
      {locale === "es" ? "Las imágenes son ilustraciones hechas con IA. No muestran a personas reales." : "The pictures are illustrations made with AI. They do not show real people."}
    </p>
  );
}
