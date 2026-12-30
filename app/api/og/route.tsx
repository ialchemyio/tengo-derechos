import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The logo comes from disk: next/og refuses to fetch images from private addresses, which is what our own origin is
// inside the container.
const logo = readFile(join(process.cwd(), "public/icons/icon-512.png")).then((b) => `data:image/png;base64,${b.toString("base64")}`);
const font = readFile(join(process.cwd(), "public/fonts/archivo-narrow-latin-700-normal.woff"));

export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

const SCENARIO_LABEL: Record<string, { en: string; es: string }> = {
  "ice-at-door": { en: "ICE at your door", es: "ICE en tu puerta" },
  "police-stop": { en: "Police traffic stop", es: "Parada de tránsito" },
  "border-patrol": {
    en: "Border Patrol encounter",
    es: "Encuentro con la Patrulla Fronteriza",
  },
  medical: {
    en: "Medical help without insurance",
    es: "Ayuda médica sin seguro",
  },
};

function clamp(text: string, max: number): string {
  return text.length > max ? text.slice(0, max - 1).trimEnd() + "…" : text;
}

export async function GET(req: Request) {
  const [logoSrc, display] = await Promise.all([logo, font]);
  const { searchParams } = new URL(req.url);
  const locale = searchParams.get("locale") === "es" ? "es" : "en";
  const scenario = searchParams.get("scenario") ?? "";
  const stepRaw = searchParams.get("step");
  const step = stepRaw && /^\d+$/.test(stepRaw) ? Number(stepRaw) : null;

  const fallbackTitle = locale === "es"
    ? "Tus derechos. Tu familia. Tu protección."
    : "Your rights. Your family. Your protection.";
  const fallbackSubtitle = locale === "es"
    ? "Información clara para emergencias."
    : "Clear information for emergencies.";

  const scenarioLabel = SCENARIO_LABEL[scenario]?.[locale];
  const titleParam = searchParams.get("title");
  const subtitleParam = searchParams.get("subtitle");

  const title = clamp(titleParam ?? fallbackTitle, 90);
  const subtitle = clamp(
    subtitleParam ?? scenarioLabel ?? fallbackSubtitle,
    120
  );

  const stepLabel = locale === "es" ? "Paso" : "Step";

  // Same world as the home page: the sky before sunrise, and red for the words to say or the step to take.
  const paper = "#fdf6e9";
  const long = title.length > 48;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: step !== null ? "#a42a1c" : "linear-gradient(180deg, #14203c 0%, #3b2f52 45%, #a9543f 82%, #d8724c 100%)",
          fontFamily: "Archivo Narrow",
          color: paper,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 38 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {/* the artwork has square white corners: show only its rounded tile */}
            <div style={{ display: "flex", width: 76, height: 76, borderRadius: 15, overflow: "hidden" }}>
              {/* next/og draws this itself; <img> is the right primitive. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img width={92} height={92} alt="" src={logoSrc} style={{ margin: "-8px" }} />
            </div>
            Tengo Derechos
          </div>
          {step !== null ? <div style={{ display: "flex" }}>{`${stepLabel} ${step}`}</div> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {scenarioLabel && step !== null ? <div style={{ fontSize: 40 }}>{scenarioLabel}</div> : null}
          <div style={{ display: "flex", flexDirection: "column", fontSize: long ? 88 : 108, lineHeight: 0.98, letterSpacing: -1.5 }}>
            {(titleParam ? [title] : title.split(/(?<=\.) /)).map((line) => <div key={line}>{line}</div>)}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 32 }}>
          <div style={{ maxWidth: 760 }}>{subtitle === scenarioLabel ? fallbackSubtitle : subtitle}</div>
          <div>tengoderechos.org</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo Narrow", data: display, weight: 700, style: "normal" }] }
  );
}
