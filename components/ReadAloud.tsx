"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { playAlone } from "@/lib/player";
import "./read-aloud.css";

const COPY = {
  es: { listen: "Escuchar todo", step: { paso: "Paso", punto: "Punto" }, of: "de", intro: "Introducción", end: "Aviso", pause: "Pausar", resume: "Seguir", prev: "Anterior", next: "Siguiente", stop: "Cerrar el audio", bar: "Lectura en voz alta", fail: "No se pudo cargar el audio. Revisa tu conexión." },
  en: { listen: "Listen to it all", step: { paso: "Step", punto: "Point" }, of: "of", intro: "Introduction", end: "Notice", pause: "Pause", resume: "Resume", prev: "Previous", next: "Next", stop: "Close audio", bar: "Read aloud", fail: "The audio did not load. Check your connection." },
};

/**
 * Reads a page from top to bottom. `clips` are the introduction, one per step, and a closing notice; the element with id
 * `${anchor}-1` is marked while its step is read.
 */
export function ReadAloud({ clips, locale, anchor }: { clips: { url: string; durationMs: number }[]; locale: Locale; anchor: "paso" | "punto" }) {
  const t = COPY[locale];
  const audio = useRef<HTMLAudioElement | null>(null);
  const [at, setAt] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const steps = clips.length - 2;

  useEffect(() => () => audio.current?.pause(), []);

  useEffect(() => {
    const el = at > 0 && at <= steps ? document.getElementById(`${anchor}-${at}`) : null;
    if (!el) return;
    el.setAttribute("data-reading", "");
    el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    return () => el.removeAttribute("data-reading");
  }, [at, steps, anchor]);

  if (!clips.length) return null;

  function stop() {
    audio.current?.pause();
    setAt(-1);
  }
  function go(i: number) {
    if (i < 0 || i >= clips.length) return stop();
    // the same element throughout: phones only let a sound continue in the one the person started
    const a = (audio.current ??= new Audio());
    a.onplay = () => setPlaying(true);
    a.onpause = () => setPlaying(false);
    a.onended = () => go(i + 1);
    a.onerror = () => { setFailed(true); setPlaying(false); setAt(-1); };
    a.src = clips[i].url;
    setFailed(false);
    setAt(i);
    playAlone(a);
  }

  const total = Math.round(clips.reduce((n, c) => n + c.durationMs, 0) / 1000);
  const label = at === 0 ? t.intro : at > steps ? t.end : `${t.step[anchor]} ${at} ${t.of} ${steps}`;
  return (
    <div className="aloud no-print">
      <button type="button" className="aloud__start" onClick={() => go(0)}>
        <Volume2 aria-hidden />
        {t.listen}
        <span>{Math.floor(total / 60)}:{String(total % 60).padStart(2, "0")}</span>
      </button>
      {failed && <p role="alert">{t.fail}</p>}
      {at >= 0 && (
        <div className="aloud__bar" role="group" aria-label={t.bar}>
          <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label={t.prev}><ChevronLeft aria-hidden /></button>
          <button type="button" onClick={() => (playing ? audio.current?.pause() : audio.current && playAlone(audio.current))} aria-label={playing ? t.pause : t.resume}>
            {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
          </button>
          <button type="button" onClick={() => go(at + 1)} aria-label={t.next}><ChevronRight aria-hidden /></button>
          <span>{label}</span>
          <button type="button" onClick={stop} aria-label={t.stop}><X aria-hidden /></button>
        </div>
      )}
    </div>
  );
}
