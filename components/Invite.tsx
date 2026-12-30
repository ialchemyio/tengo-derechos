"use client";

// "Bring someone": pick who it is for, read the message, send it from your own phone.
// Nothing is sent to us: the links only open WhatsApp or the phone's own messages.
import { useState } from "react";
import Link from "next/link";
import { Check, Copy, MessageCircle, Printer } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { buildWhatsAppHref } from "@/lib/share";
import { siteUrl } from "@/lib/seo";
import { WhatsAppGlyph } from "./icons/WhatsAppGlyph";
import "./invite.css";

const COPY = {
  es: {
    title: "Trae a alguien contigo",
    lead: "Un mensaje de una persona conocida da más confianza que cualquier anuncio. Escoge a quién invitas y mándalo desde tu teléfono.",
    who: "¿A quién invitas?", preview: "Tu mensaje", whatsapp: "Enviar por WhatsApp", sms: "Mensaje de texto", copy: "Copiar", copied: "Copiado",
    failed: "No se pudo copiar. Mantén presionado el mensaje para copiarlo.",
    privacy: "No vemos a quién invitas ni qué escribes.",
    sign: "¿Tienes una iglesia, clínica, tienda o escuela?", signLink: "Imprime un letrero",
    people: [
      { label: "Mi familia", text: "Encontré un lugar que explica nuestros derechos paso por paso, en español y gratis. Míralo con calma y guárdalo. Estás en tu casa:" },
      { label: "Un vecino", text: "¡Hola! Te comparto esta página por si algún día te sirve. Explica qué hacer y qué decir, en español y en inglés. Es gratis y no hay que crear una cuenta. Pasa cuando quieras:" },
      { label: "Mi iglesia o grupo", text: "Hola a todos. Les comparto un lugar para la comunidad: guías claras sobre qué hacer si llega ICE, en una parada de policía o en el hospital. En español e inglés, gratis. Todos son bienvenidos:" },
    ],
  },
  en: {
    title: "Bring someone with you",
    lead: "A message from someone you know means more than any ad. Choose who you are inviting and send it from your own phone.",
    who: "Who are you inviting?", preview: "Your message", whatsapp: "Send on WhatsApp", sms: "Text message", copy: "Copy", copied: "Copied",
    failed: "Could not copy. Press and hold the message to copy it.",
    privacy: "We do not see who you invite or what you write.",
    sign: "Do you have a church, clinic, shop or school?", signLink: "Print a sign",
    people: [
      { label: "My family", text: "I found a place that explains our rights step by step, in Spanish and English, for free. Take your time with it and save it. You are welcome here:" },
      { label: "A neighbor", text: "Hi! Sharing this page in case it ever helps you. It explains what to do and what to say, in Spanish and English. It is free and there is no account to create. Come in any time:" },
      { label: "My church or group", text: "Hi everyone. Sharing a place for the community: clear guides on what to do if ICE comes, at a police stop or at the hospital. In Spanish and English, free. Everyone is welcome:" },
    ],
  },
} as const;

export function Invite({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const [who, setWho] = useState(0);
  const [done, setDone] = useState<"" | "ok" | "no">("");
  const url = locale === "es" ? `${siteUrl}/es?i=1` : `${siteUrl}/?lang=en&i=1`;
  const text = t.people[who].text;

  const copy = async () => {
    const ok = await navigator.clipboard.writeText(`${text} ${url}`).then(() => true, () => false);
    setDone(ok ? "ok" : "no");
    setTimeout(() => setDone(""), 4000);
  };

  return (
    <section id="invita" className="invite" aria-labelledby="invite-title">
      <div className="invite__in">
        <div>
          <h2 id="invite-title">{t.title}</h2>
          <p className="invite__lead">{t.lead}</p>
          <p className="invite__sign">{t.sign} <Link href={locale === "es" ? "/es/invite" : "/invite"}><Printer size={18} aria-hidden />{t.signLink}</Link></p>
        </div>
        <div>
          <fieldset>
            <legend>{t.who}</legend>
            {t.people.map((p, i) => (
              <label key={p.label}>
                <input type="radio" name="who" checked={who === i} onChange={() => { setWho(i); setDone(""); }} />
                <span>{p.label}</span>
              </label>
            ))}
          </fieldset>
          <div className="invite__note">
            <b>{t.preview}</b>
            <p aria-live="polite">{text} <span>{url.replace("https://", "")}</span></p>
          </div>
          <div className="invite__send">
            <a className="btn btn--solid" href={buildWhatsAppHref(url, locale, text)} target="_blank" rel="noopener noreferrer"><WhatsAppGlyph size={20} />{t.whatsapp}</a>
            <a className="btn btn--line" href={`sms:?&body=${encodeURIComponent(`${text} ${url}`)}`}><MessageCircle size={18} aria-hidden />{t.sms}</a>
            <button type="button" className="btn btn--line" onClick={copy}>{done === "ok" ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}{done === "ok" ? t.copied : t.copy}</button>
          </div>
          <p className="invite__privacy" role="status">{done === "no" ? t.failed : t.privacy}</p>
        </div>
      </div>
    </section>
  );
}
