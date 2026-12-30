"use client";

// The home page opens inside the house. Scrolling is walking, and the morning comes up as you go.
// All words are real HTML over the canvas. Without WebGL, with reduced motion or Save-Data, or if the browser drops
// the 3D, the walk is removed (html[data-space]) and the page is the headline, still cards and every guide below.

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, ShieldAlert, X } from "lucide-react";
import { AudioButton } from "./AudioButton";
import { useDeviceTier } from "@/lib/device-tier";
import type { Locale } from "@/lib/i18n";
import { roomStop, walkLength, type SpaceCard, type SpaceRoom } from "@/lib/space";
import type { SpaceScene } from "@/lib/space-scene";
import "./space.css";

const COPY = {
  es: {
    welcome: ["Esta es", "tu casa"], walk: "Pasa, estás en tu casa", skip: "Ver las guías", step: "Paso a paso", full: "Guía completa", say: "Puedes decir",
    dont: "Evita", listen: "Escuchar", of: "de", prev: "Paso anterior", next: "Paso siguiente", close: "Cerrar", view: "Ver",
    rooms: "Situaciones", room: "Situación", end: "Siempre hay lugar para uno más.", invite: "Invita a alguien", arrived: "Alguien te guardó un lugar",
  },
  en: {
    welcome: ["You are", "welcome here"], walk: "Come inside", skip: "See the guides", step: "Step by step", full: "Full guide", say: "You may say",
    dont: "Avoid", listen: "Listen", of: "of", prev: "Previous step", next: "Next step", close: "Close", view: "View",
    rooms: "Situations", room: "Situation", end: "There is always room for one more.", invite: "Invite someone", arrived: "Someone saved you a seat",
  },
} as const;

// An invitation link ends in ?i=1. It says nothing about who sent it or who opened it.
const never = () => () => {};
const invited = () => new URLSearchParams(location.search).get("i") === "1";

type Props = {
  locale: Locale;
  rooms: SpaceRoom[];
  headline: string;
  sentence: string;
  help: { label: string; href: string };
  plan: { label: string; href: string };
};

export function Space({ locale, rooms, headline, sentence, help, plan }: Props) {
  const t = COPY[locale];
  const tier = useDeviceTier();
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const scene = useRef<SpaceScene | null>(null);
  const backToTop = useRef(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [room, setRoom] = useState(-2);
  const [focus, setFocus] = useState<SpaceCard | null>(null);
  const arrived = useSyncExternalStore(never, invited, () => false);
  const on = tier > 0 && !failed;

  const goTo = useCallback((walk: number) => {
    const el = track.current, s = stage.current;
    if (el && s) window.scrollTo({ top: el.offsetTop + walk * s.offsetHeight, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (tier === 0 || failed) {
      delete root.dataset.space;
      if (backToTop.current && track.current) window.scrollTo({ top: track.current.offsetTop, behavior: "instant" });
      backToTop.current = false;
      return;
    }
    root.dataset.space = "1";
    let off = false;
    const font = getComputedStyle(document.querySelector("#hero-title")!).fontFamily;
    Promise.all([import("@/lib/space-scene"), document.fonts.load(`800 condensed 80px ${font}`).catch(() => null)])
      .then(([{ mountSpace }]) => {
        if (off || !canvas.current) return;
        scene.current = mountSpace({
          canvas: canvas.current, tier, rooms, font, logo: "/icons/icon-1024-transparent.png", sayLabel: t.say, welcome: [...t.welcome],
          getWalk: () => {
            const el = track.current, s = stage.current;
            return el && s ? Math.max(0, -el.getBoundingClientRect().top / s.offsetHeight) : 0;
          },
          onReady: () => setReady(true),
          onLost: () => {
            // The walk's height goes with the 3D, so anyone inside is returned to its top instead of somewhere random.
            backToTop.current = (track.current?.getBoundingClientRect().bottom ?? 0) > 0;
            setReady(false);
            setRoom(-2);
            setFocus(null);
            setFailed(true);
          },
          onRoom: setRoom,
          onFocus: setFocus,
          onPickRing: (c) => {
            goTo(roomStop(c.room));
            scene.current?.openAt(c.room, c.n, roomStop(c.room));
          },
          onHover: (over, x, y) => {
            const el = tag.current;
            if (!el) return;
            el.classList.toggle("is-on", over);
            if (over) el.style.transform = `translate(${x}px, ${y}px)`;
          },
        });
      })
      .catch(() => !off && setFailed(true));
    return () => {
      off = true;
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, [tier, failed, rooms, t, goTo]);

  // the header is part of the picture until the walk has scrolled away
  useEffect(() => {
    const root = document.documentElement;
    const io = new IntersectionObserver(([x]) => { root.toggleAttribute("data-past", !x.isIntersecting); }, { rootMargin: "0px 0px -95% 0px" });
    if (track.current) io.observe(track.current);
    return () => { io.disconnect(); root.removeAttribute("data-past"); };
  }, []);

  const open = focus !== null;
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") scene.current?.release();
      if (e.key === "ArrowRight") scene.current?.step(1);
      if (e.key === "ArrowLeft") scene.current?.step(-1);
    };
    window.addEventListener("keydown", key);
    panel.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("keydown", key);
      opener.current?.focus({ preventScroll: true });
      opener.current = null;
    };
  }, [open]);

  const tour = (i: number, el: HTMLElement) => {
    opener.current = el;
    scene.current?.open(i, 1);
  };
  const fan = rooms[0].cards.slice(1, 4); // the same three the 3D ring opens with; more than three can't be read side by side

  return (
    <section ref={track} lang={locale} className="space" style={{ "--walk": walkLength(rooms.length) } as CSSProperties} aria-labelledby="hero-title">
      <div ref={stage} className={`space__stage ${ready ? "is-ready" : ""} ${room > -2 ? "is-inside" : ""} ${room >= 0 && !open ? "is-titled" : ""}`}>
        <ul className="space__fan" aria-hidden="true">
          {fan.map((c, i) => (
            <li key={`${c.room}-${c.n}`} className={c.say ? "is-say" : ""} style={{ "--i": i - 1 } as CSSProperties}>
              <b>{c.n}</b>
              <span>{c.say ? `“${c.say}”` : c.command}</span>
            </li>
          ))}
        </ul>
        {on && <canvas ref={canvas} className="space__canvas" aria-hidden="true" />}
        {on && <span ref={tag} className="space__tag" aria-hidden="true"><span>{t.view}</span></span>}

        <div className={`space__intro ${room === -2 ? "" : "is-past"}`}>
          {arrived && <p className="space__arrived">{t.arrived}</p>}
          <h1 id="hero-title">{headline.split(/(?<=\.) /).map((line, i) => <span key={line}>{i ? " " : ""}{line}</span>)}</h1>
          <p>{sentence}</p>
          <div className="space__cta">
            <Link className="btn btn--help" href={help.href}><ShieldAlert size={20} aria-hidden />{help.label}</Link>
            {on
              ? <button type="button" className="btn btn--line" onClick={() => goTo(roomStop(0))}>{t.walk}</button>
              : <a className="btn btn--line" href="#guias">{t.skip}</a>}
          </div>
        </div>

        {on && (
          <>
            {rooms.map((r, i) => (
              <div key={r.slug} className={`space__room ${room === i && !open ? "is-on" : ""}`}>
                <h2>{r.name}</h2>
                <div>
                  <button type="button" className="btn btn--paper" onClick={(e) => tour(i, e.currentTarget)}>{t.step}</button>
                  <Link className="more" href={r.href}>{t.full}<ArrowRight size={18} aria-hidden /></Link>
                </div>
              </div>
            ))}

            <div className={`space__end ${room === rooms.length ? "is-on" : ""}`}>
              <p>{t.end}</p>
              <div>
                <a className="btn btn--paper" href="#invita">{t.invite}</a>
                <Link className="btn btn--line" href={plan.href}>{plan.label}</Link>
              </div>
            </div>

            <nav className={`space__guide ${room > -2 && room < rooms.length && !open ? "is-on" : ""}`} aria-label={t.rooms}>
              {rooms.map((r, i) => (
                <button key={r.slug} type="button" aria-current={room === i ? "true" : undefined} className={i < room ? "is-done" : undefined} onClick={() => goTo(roomStop(i))}><span>{r.name}</span></button>
              ))}
              <a href="#guias"><span>{t.skip}</span></a>
            </nav>

            <div ref={panel} tabIndex={-1} role="group" aria-label={focus ? rooms[focus.room].name : t.step} className={`space__panel ${open ? "is-on" : ""}`} inert={!open}>
              {focus && (
                <>
                  <div aria-live="polite">
                    <p className="space__count">{rooms[focus.room].name}, {focus.n} {t.of} {rooms[focus.room].cards.length}</p>
                    <h2>{focus.command}</h2>
                    <p>{focus.detail}</p>
                    {focus.say && <p className="space__say"><b>{t.say}</b>“{focus.say}”</p>}
                    {focus.doNot && <p className="space__dont"><b>{t.dont}</b>{focus.doNot}</p>}
                  </div>
                  {focus.audio && <AudioButton key={focus.audio.url} src={focus.audio.url} durationMs={focus.audio.durationMs} label={t.listen} locale={locale} />}
                </>
              )}
              <div className="space__keys">
                <button type="button" onClick={() => scene.current?.step(-1)} aria-label={t.prev}><ChevronLeft aria-hidden /></button>
                <button type="button" onClick={() => scene.current?.step(1)} aria-label={t.next}><ChevronRight aria-hidden /></button>
                {focus && <Link href={rooms[focus.room].href}>{t.full}</Link>}
                <button type="button" onClick={() => scene.current?.release()} aria-label={t.close}><X aria-hidden /></button>
              </div>
            </div>
            <span className="sr-only" aria-live="polite">{room >= 0 && room < rooms.length ? `${t.room}: ${rooms[room].name}` : ""}</span>
          </>
        )}
      </div>
    </section>
  );
}
