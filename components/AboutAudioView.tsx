import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import type { Locale } from "@/lib/i18n";
import { allClips } from "@/lib/audio";

const copy = {
  en: {
    title: "About the audio",
    intro:
      "Every emergency guide and every rights page can be read to you, start to finish, in English or Spanish. Press “Listen to it all” at the top of the page. In the guides, the words you may say to an officer also have their own Listen button.",
    sections: [
      {
        h: "Whose voice is it?",
        body: [
          "It is a computer-made (AI) voice. No person recorded it, and it is not a copy of anyone's voice. We designed one for English and one for Spanish, to sound calm and unhurried.",
          "Sound never starts by itself. It plays only when you press the button, and only one recording plays at a time.",
        ],
      },
      {
        h: "How is it checked?",
        body: [
          "A second computer program listens to each recording and writes down what it hears. We publish the recording only if that matches the words on the page, including every “no” and “never”.",
          "No attorney has listened to the recordings yet. If the audio and the page ever differ, trust the page.",
        ],
      },
      {
        h: "Does it work without a connection?",
        body: [
          "Not yet. The written guides are saved on your phone, but the audio needs a connection.",
        ],
      },
      {
        h: "Heard a mistake?",
        body: [
          "We do not have an address for audio corrections yet. It will be listed here as soon as it works.",
        ],
      },
    ],
  },
  es: {
    title: "Sobre el audio",
    intro:
      "Cada guía de emergencia y cada página de derechos se puede escuchar completa, en español o en inglés. Toca «Escuchar todo» al principio de la página. En las guías, las palabras que puedes decirle a un agente también tienen su propio botón de Escuchar.",
    sections: [
      {
        h: "¿De quién es la voz?",
        body: [
          "Es una voz hecha por computadora (inteligencia artificial). Ninguna persona la grabó y no es copia de la voz de nadie. Diseñamos una para español y otra para inglés, para que suenen tranquilas y sin prisa.",
          "El audio nunca empieza solo. Suena únicamente cuando tocas el botón, y solo una grabación a la vez.",
        ],
      },
      {
        h: "¿Cómo se revisa?",
        body: [
          "Otro programa escucha cada grabación y escribe lo que oye. Solo publicamos la grabación si coincide con las palabras de la página, incluido cada «no» y cada «nunca».",
          "Ningún abogado ha escuchado las grabaciones todavía. Si el audio y la página no coinciden, confía en la página.",
        ],
      },
      {
        h: "¿Funciona sin conexión?",
        body: [
          "Todavía no. Las guías escritas se guardan en tu teléfono, pero el audio necesita conexión.",
        ],
      },
      {
        h: "¿Oíste un error?",
        body: [
          "Todavía no tenemos una dirección para correcciones de audio. La publicaremos aquí en cuanto funcione.",
        ],
      },
    ],
  },
} as const;

export function AboutAudioView({ locale }: { locale: Locale }) {
  const c = copy[locale];
  const clips = allClips();
  const minutes = Math.round(clips.reduce((n, a) => n + a.durationMs, 0) / 60000);
  return (
    <>
      <SiteHeader locale={locale} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <h1 className="text-3xl font-extrabold text-zinc-900 sm:text-4xl">
          {c.title}
        </h1>
        <p className="mt-2 text-zinc-700">{c.intro}</p>

        <p className="mt-3 text-sm text-zinc-600">
          {locale === "es" ? `${clips.length} grabaciones · ${minutes} minutos en total` : `${clips.length} recordings · ${minutes} minutes in all`}
        </p>

        {c.sections.map((s) => (
          <section key={s.h} className="mt-6">
            <h2 className="text-xl font-bold text-zinc-900">{s.h}</h2>
            <ul className="mt-2 list-inside list-disc space-y-1.5 text-zinc-800">
              {s.body.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
