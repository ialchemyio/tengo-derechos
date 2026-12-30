import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Volume2 } from "lucide-react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { TrustBanner } from "./TrustBanner";
import { OfflineNotice } from "./OfflineNotice";
import { ShareWhatsAppButton } from "./ShareWhatsAppButton";
import { Space } from "./Space";
import { guides } from "@/lib/content";
import { getStepClip, hasAudioForGuide } from "@/lib/audio";
import { buildRooms } from "@/lib/space";
import { dict, type Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/seo";

/** AI-made illustrations in public/photos, two widths each. Decorative: the words beside them carry the meaning. */
function Photo({ name, sizes, widths = [560, 1000] }: { name: string; sizes: string; widths?: number[] }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed; nothing for the optimizer to do
    <img src={`/photos/${name}-${widths[0]}.webp`} srcSet={widths.map((w) => `/photos/${name}-${w}.webp ${w}w`).join(", ")} sizes={sizes} alt="" loading="lazy" decoding="async" />
  );
}

export function HomeView({ locale }: { locale: Locale }) {
  const t = dict[locale];
  const es = locale === "es";
  const p = (path: string) => (es ? `/es${path}` : path);
  const rooms = buildRooms(
    guides,
    { "ice-at-door": t.iceAtDoor, "police-stop": t.policeStop, "border-patrol": t.borderPatrol, medical: t.medical },
    locale,
    getStepClip,
  );

  return (
    <>
      <SiteHeader locale={locale} wide />
      <main className="w-full flex-1">
        <Space
          locale={locale}
          rooms={rooms}
          headline={t.tagline}
          sentence={t.heroSub}
          help={{ label: t.needHelp, href: p("/emergency") }}
          plan={{ label: es ? "Haz tu plan familiar" : "Make your family plan", href: p("/prepare") }}
        />

        <section id="guias" className="scroll-mt-16">
          <div className="mx-auto flex max-w-[1288px] flex-wrap items-end justify-between gap-x-8 gap-y-3 px-5 pb-9 pt-16 sm:px-6 sm:pt-24">
            <h2 className="font-display text-5xl font-extrabold leading-[.96] text-[var(--accent)] sm:text-7xl">{t.whatHappening}</h2>
            <Link href={p("/emergency")} className="more text-[var(--accent)]">
              {es ? "Ver toda la ayuda de emergencia" : "See all emergency help"}
              <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
          <div className="rooms">
            {rooms.map((r) => (
                <Link key={r.slug} href={r.href} style={{ "--wall": r.wall, "--ink": r.ink } as CSSProperties}>
                  <Photo name={r.slug} sizes="(max-width: 960px) 50vw, 25vw" />
                  <div>
                    <h3>{r.name}</h3>
                    <p className="mt-3 flex items-center gap-2">
                      {r.cards.length} {es ? "pasos" : "steps"}
                      {hasAudioForGuide(r.slug, locale) ? <><span aria-hidden>·</span><Volume2 className="shrink-0" size={18} aria-hidden /><span className="max-sm:sr-only">Audio</span></> : null}
                      <ArrowRight className="ml-auto shrink-0" size={24} aria-hidden />
                    </p>
                  </div>
                </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-[1288px] gap-x-16 gap-y-10 px-5 py-16 sm:px-6 sm:py-24 md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col">
            <h2 className="font-display text-5xl font-extrabold leading-[.96] text-[var(--accent)] sm:text-6xl">
              {es ? "Encuentra a alguien que te ayude" : "Find someone who can help"}
            </h2>
            <ul className="mt-8 flex grow flex-col border-t border-[var(--hairline)]">
              {[
                { href: "/lawyers", title: t.findLawyer, sub: es ? "Ayuda legal en tu estado" : "Legal help in your state" },
                { href: "/resources", title: t.resources, sub: es ? "Organizaciones y clínicas" : "Organizations and clinics" },
                { href: "/rights", title: t.rights, sub: es ? "Policía, trabajo, vivienda y salud" : "Police, work, housing and health" },
              ].map((x) => (
                <li key={x.href} className="flex grow flex-col border-b border-[var(--hairline)]">
                  <Link href={p(x.href)} className="group flex grow items-center justify-between gap-6 py-5">
                    <span>
                      <span className="font-display block text-3xl font-extrabold leading-tight text-[var(--accent)] group-hover:text-[var(--brand-deep)]">{x.title}</span>
                      <span className="text-[var(--muted)]">{x.sub}</span>
                    </span>
                    <ArrowRight className="shrink-0 text-[var(--brand-deep)] transition group-hover:translate-x-1.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="plan flex flex-col gap-8 bg-[var(--accent)] text-[#fdf6e9]">
            <Photo name="family-plan" sizes="(max-width: 768px) 100vw, 600px" widths={[800, 1400]} />
            <div className="px-7 sm:px-10">
              <h2 className="font-display text-5xl font-extrabold leading-[.96] sm:text-6xl">
                {es ? "Prepárense antes de que pase algo" : "Get ready before anything happens"}
              </h2>
              <p className="mt-4 text-lg text-[#dde2ec]">
                {es
                  ? "Escribe a quién llamar y quién cuida a los niños. Luego imprímelo y guárdalo en casa."
                  : "Write down who to call and who looks after the children. Then print it and keep it at home."}
              </p>
            </div>
            <Link href={p("/prepare")} className="btn mx-7 mb-7 mt-auto self-start sm:mx-10 sm:mb-10 bg-[#fdf6e9] text-[var(--accent)] hover:bg-[#f3d9b8]">
              {es ? "Haz un plan familiar" : "Make a family plan"}
            </Link>
          </div>
        </section>

        <section className="bg-[var(--donate)] text-white">
          <div className="mx-auto flex max-w-[1288px] flex-col gap-8 px-5 py-14 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-6">
              <Heart className="heartbeat h-14 w-14 shrink-0 fill-white stroke-white" aria-hidden />
              <h2 className="font-display text-4xl font-extrabold leading-none sm:text-5xl">
                {es ? "Apoya a las familias en momentos difíciles" : "Support families in difficult moments"}
              </h2>
            </div>
            <Link href={p("/donate")} className="btn shrink-0 bg-white text-[var(--donate)] hover:bg-[var(--donate-soft)]">{t.donate}</Link>
          </div>
        </section>

        <div className="mx-auto max-w-[1288px] space-y-4 px-5 pt-14 sm:px-6">
          <div className="flex flex-col items-start gap-4 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-display text-3xl font-extrabold leading-tight text-[var(--accent)]">
              {es ? "Comparte estas guías con quien lo necesite." : "Share these guides with someone who needs them."}
            </p>
            <ShareWhatsAppButton url={`${siteUrl}${es ? "/es" : "/"}`} locale={locale} />
          </div>
          <TrustBanner locale={locale} />
          <OfflineNotice locale={locale} />
          <p className="text-sm text-[var(--muted)]">
            {es ? "Las imágenes son ilustraciones hechas con IA. No muestran a personas reales." : "The pictures are illustrations made with AI. They do not show real people."}
          </p>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
