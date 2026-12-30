// The walk on the home page: one room per emergency guide, one card per step. All words come from lib/content.ts;
// nothing is written for the 3D. buildRooms() runs on the server so the guide library stays out of the client bundle.
import type { EmergencyGuide } from "./content";
import type { AudioClip } from "./audio";
import type { Locale } from "./i18n";

export type SpaceCard = {
  room: number;
  n: number;
  command: string;
  detail: string;
  say?: string;
  doNot?: string;
  audio?: Pick<AudioClip, "url" | "durationMs">;
};
export type SpaceRoom = { slug: string; name: string; href: string; wall: string; ink: string; cards: SpaceCard[] };

/** Wall paint per guide, and the ink of the lettering painted on that wall. Neighbours must differ: you see one room through the next. */
export const PAINT: Record<string, { wall: string; ink: string }> = {
  "ice-at-door": { wall: "#b4532a", ink: "#fff3e2" },
  "police-stop": { wall: "#2f4f86", ink: "#fff3e2" },
  "border-patrol": { wall: "#d79a35", ink: "#1f2c44" },
  medical: { wall: "#a93a4c", ink: "#fff3e2" },
};

export function buildRooms(
  guides: EmergencyGuide[],
  names: Record<string, string>,
  locale: Locale,
  clip: (slug: string, step: number, locale: Locale) => AudioClip | null,
): SpaceRoom[] {
  return guides.map((g, room) => ({
    slug: g.slug,
    name: names[g.slug] ?? g.title[locale],
    href: `${locale === "es" ? "/es" : ""}/emergency/${g.slug}`,
    ...(PAINT[g.slug] ?? PAINT["ice-at-door"]),
    cards: g.steps.map((s, i) => {
      const a = clip(g.slug, i, locale);
      return {
        room, n: i + 1, command: s.command[locale], detail: s.detail[locale],
        say: s.say?.[locale], doNot: s.doNot?.[locale],
        audio: a ? { url: a.url, durationMs: a.durationMs } : undefined,
      };
    }),
  }));
}

// Scroll, in screen heights.
export const ENTER = 1.5;
export const PER_ROOM = 1.3;
/** How far past the last door the walk goes, in rooms. */
export const TERRACE = 0.42;
export const walkLength = (rooms: number) => ENTER + (rooms + TERRACE) * PER_ROOM + 0.35;
/** Scroll position that shows a room and what stands in it. */
export const roomStop = (i: number) => ENTER + (i + 0.3) * PER_ROOM;
