// A sign for a church, clinic, shop or school. In both languages, because a door is read by everyone.
import QR from "qrcode";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { PrintButton } from "./PrintButton";
import type { Locale } from "@/lib/i18n";
import { siteUrl } from "@/lib/seo";
import "./space.css";
import "./invite.css";

const PAPER = ["#d42a76", "#f2a62e", "#2f5a94", "#c8342b", "#7a53b4"];

export async function InviteSignView({ locale }: { locale: Locale }) {
  const es = locale === "es";
  const qr = await QR.toString(`${siteUrl}/es?i=1`, { type: "svg", margin: 0, errorCorrectionLevel: "Q", color: { dark: "#1f2c44", light: "#fdf6e9" } });
  return (
    <>
      <SiteHeader locale={locale} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <div className="no-print flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="font-display text-5xl font-extrabold leading-none text-[var(--accent)]">{es ? "Un letrero para tu puerta" : "A sign for your door"}</h1>
            <p className="mt-4 text-lg">{es
              ? "Imprímelo y ponlo donde la gente lo vea: la iglesia, la clínica, la tienda, la lavandería o la escuela. Pide permiso si el lugar no es tuyo."
              : "Print it and put it where people will see it: church, clinic, shop, laundromat or school. Ask first if the place is not yours."}</p>
          </div>
          <PrintButton label={es ? "Imprimir el letrero" : "Print the sign"} />
        </div>
        <article className="sign" aria-label={es ? "Letrero" : "Sign"}>
          <svg className="sign__cut" viewBox="0 0 760 104" aria-hidden="true">
            <path d="M0 6H760" stroke="#1f2c44" strokeWidth="2" />
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} transform={`translate(${8 + i * 83} 6)`} fill={PAPER[i % 5]} fillRule="evenodd"
                d={i % 2
                  ? "M0 0H78V78q-6.500 14-13 0q-6.500 14-13 0q-6.500 14-13 0q-6.500 14-13 0q-6.500 14-13 0q-6.500 14-13 0ZM39 62C8 40 18 18 39 32C60 18 70 40 39 62Z"
                  : "M0 0H78V78q-6.500 14-13 0q-6.500 14-13 0q-6.500 14-13 0q-6.500 14-13 0q-6.500 14-13 0q-6.500 14-13 0ZM39 18l6 14 15-6-6 15 14 6-14 6 6 15-15-6-6 14-6-14-15 6 6-15-14-6 14-6-6-15 15 6Z"} />
            ))}
          </svg>
          <div className="sign__body">
            <h2 lang="es">Pasa, estás en tu casa</h2>
            <p lang="en">Come in, you are welcome here</p>
            <p className="sign__what"><span lang="es">Conoce tus derechos paso por paso: en la puerta, en el carro, en el hospital.</span><br /><span lang="en">Know your rights, step by step: at the door, in the car, at the hospital.</span></p>
            <div className="sign__qr" role="img" aria-label={es ? "Código QR que abre tengoderechos.org" : "QR code that opens tengoderechos.org"} dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="sign__url">{siteUrl.replace("https://", "")}</p>
            <p className="sign__free"><span lang="es">Gratis. Español e inglés.</span> <span lang="en">Free. Spanish and English.</span></p>
          </div>
        </article>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
