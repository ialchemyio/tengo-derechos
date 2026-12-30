import Link from "next/link";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { GuideTiles } from "./GuideTiles";
import { PhotoNote } from "./Photo";
import { TrustBanner } from "./TrustBanner";
import { dict, type Locale } from "@/lib/i18n";
import { guides } from "@/lib/content";
import { getNarratedStep } from "@/lib/audio";
import { buildRooms } from "@/lib/space";

export function EmergencyHubView({ locale }: { locale: Locale }) {
  const t = dict[locale];
  const home = locale === "es" ? "/es" : "/";
  const rooms = buildRooms(
    guides,
    { "ice-at-door": t.iceAtDoor, "police-stop": t.policeStop, "border-patrol": t.borderPatrol, medical: t.medical },
    locale,
    getNarratedStep,
  );
  const about: Record<string, string> = locale === "es"
    ? {
        "ice-at-door": "Pasos a seguir si oficiales de inmigración llegan a tu casa.",
        "police-stop": "Qué hacer durante una parada de tránsito.",
        "border-patrol": "Qué hacer durante un encuentro con la Patrulla Fronteriza.",
        medical: "Cómo conseguir atención médica, incluso sin seguro.",
      }
    : {
        "ice-at-door": "Steps to take if immigration officers come to your home.",
        "police-stop": "What to do during a traffic stop.",
        "border-patrol": "What to do during a Border Patrol encounter.",
        medical: "How to get medical help, even without insurance.",
      };
  return (
    <>
      <SiteHeader locale={locale} />
      <main className="w-full flex-1">
        <div className="mx-auto max-w-[1288px] px-5 pb-6 pt-8 sm:px-6 sm:pb-9 sm:pt-14">
          <h1 className="font-display text-4xl font-extrabold leading-[.96] text-[var(--accent)] sm:text-7xl">{t.emergency}</h1>
          <p className="mt-3 text-[var(--muted)] sm:text-lg">{t.chooseSituation}</p>
        </div>
        <GuideTiles rooms={rooms} locale={locale} about={about} as="h2" />
        <div className="mx-auto max-w-[1288px] px-5 pb-10 sm:px-6">
        <div className="mt-8">
          <TrustBanner locale={locale} />
        </div>

        <p className="mt-6 text-sm">
          <Link
            href={home}
            className="font-semibold text-[var(--brand-deep)] hover:underline"
          >
            ← {t.backHome}
          </Link>
        </p>
        <div className="mt-6"><PhotoNote locale={locale} /></div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
