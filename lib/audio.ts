// Read-aloud recordings. scripts/generate-audio.py makes them from lib/content.ts and lib/rights.ts, and writes the
// manifest; run it again whenever those words change. scripts/check-audio.mjs fails if a recording no longer matches.
import type { Locale } from "./i18n";
import manifest from "@/public/audio/manifest.json" with { type: "json" };

export type AudioClip = { url: string; durationMs: number; bytes: number; transcript: string };

/** "say:<guide>" by step; "guide:<guide>" is the introduction, then every step; "rights:<topic>" likewise; "end" closes them all. */
const clips = manifest.clips as unknown as Record<string, Partial<Record<Locale, (AudioClip | null)[]>>>;

/** Only the phrase to say to an officer or at a counter. */
export const getStepClip = (slug: string, step: number, locale: Locale) => clips[`say:${slug}`]?.[locale]?.[step] ?? null;

/** One whole step of a guide. */
export const getNarratedStep = (slug: string, step: number, locale: Locale) => clips[`guide:${slug}`]?.[locale]?.[step + 1] ?? null;

/** A whole page, in order. Empty if any part is missing: a guide with a step skipped would mislead. */
export function getNarration(kind: "guide" | "rights", slug: string, parts: number, locale: Locale): AudioClip[] {
  const all = [...(clips[`${kind}:${slug}`]?.[locale] ?? []), ...(clips.end?.[locale] ?? [])];
  return all.length === parts + 2 && all.every((c) => c !== null) ? (all as AudioClip[]) : [];
}

export const allClips = (): AudioClip[] => Object.values(clips).flatMap((l) => [...(l.es ?? []), ...(l.en ?? [])]).filter((c): c is AudioClip => c !== null);

export const isAudioPwaCachingEnabled = () => process.env.NEXT_PUBLIC_PWA_AUDIO === "1";
