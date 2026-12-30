import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Volume2 } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import type { SpaceRoom } from "@/lib/space";
import { getNarratedStep } from "@/lib/audio";
import { Photo } from "./Photo";

/** The four guides as painted walls with a picture. `about` adds a line under each name on larger screens. */
export function GuideTiles({ rooms, locale, about, as: Name = "h3" }: { rooms: SpaceRoom[]; locale: Locale; about?: Record<string, string>; as?: "h2" | "h3" }) {
  return (
    <div className={about ? "rooms rooms--short" : "rooms"}>
      {rooms.map((r) => (
        <Link key={r.slug} href={r.href} style={{ "--wall": r.wall, "--ink": r.ink } as CSSProperties}>
          <Photo name={r.slug} sizes="(max-width: 960px) 50vw, 25vw" />
          <div>
            <Name>{r.name}</Name>
            {about ? <p className="mt-3 max-sm:sr-only">{about[r.slug]}</p> : null}
            <p className="mt-3 flex items-center gap-2">
              {r.cards.length} {locale === "es" ? "pasos" : "steps"}
              {getNarratedStep(r.slug, 0, locale) ? <><span aria-hidden>·</span><Volume2 className="shrink-0" size={18} aria-hidden /><span className="max-sm:sr-only">Audio</span></> : null}
              <ArrowRight className="ml-auto shrink-0" size={24} aria-hidden />
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
