import { DocPageView, type DocSection } from "./DocPageView";
import type { Locale } from "@/lib/i18n";

// Tengo Derechos Terms of Use.
//
// We are a civic-information nonprofit. The site has no user accounts,
// no paid subscriptions, no auto-renewing services. The only money path
// is donations through Stripe Checkout, which can be a one-time gift or
// a recurring monthly gift the donor chooses.
//
// These Terms are written plainly because most readers will be in a
// stressful real-life situation when they hit the site. Long blocks of
// legalese are themselves a kind of barrier.
const COPY: Record<
  Locale,
  { title: string; intro: string; sections: DocSection[] }
> = {
  en: {
    title: "Terms of Use",
    intro:
      "Plain-language terms that govern how you may use Tengo Derechos. By using this site you agree to these terms.",
    sections: [
      {
        h: "What this site is",
        body: [
          "Tengo Derechos is a free, bilingual (English + Spanish) civic-information project. It explains constitutional and statutory rights that apply during ICE encounters, police stops, Border Patrol stops, and emergency medical care. It also lists community resources and accepts voluntary donations.",
          "We are operating as a fiscally-sponsored project pending 501(c)(3) determination. Donations are accepted on a 'donation pending charitable status' basis; we will provide an updated tax-deductibility statement once final determination is issued.",
        ],
      },
      {
        h: "This is not legal advice",
        body: [
          "Every guide on this site is general civic education. It is not legal advice and does not create an attorney-client relationship. We work with licensed attorneys to review guides for accuracy, but the right action in your specific situation depends on facts only you and your lawyer know. If you need legal advice, contact a licensed attorney in your state. Free and low-cost options are listed in the resources directory.",
          "We do not guarantee outcomes. A correct invocation of your rights does not guarantee that a government agent will respect them in the moment. Document what happened (date, badge number, witnesses) and consult counsel afterward.",
        ],
      },
      {
        h: "Acceptable use",
        body: [
          {
            kind: "list",
            items: [
              "You may read, save, print, embed, translate, share, and re-publish our content under the terms of the site's Creative Commons license (CC BY-SA 4.0) with attribution to Tengo Derechos.",
              "You may not scrape the donation flow, abuse the API, attempt to bypass security, run vulnerability scans without coordination, or impersonate Tengo Derechos.",
              "You may not modify our content in a way that misrepresents what we said. Translations and adaptations are welcome but must label themselves as adaptations.",
              "You may not use Tengo Derechos branding (logo, name, color palette) to imply endorsement of services we have not endorsed.",
            ],
          },
        ],
      },
      {
        h: "AI-generated and AI-indexed content",
        body: [
          "Some content drafts are produced with AI assistance and then reviewed by humans and attorneys before publication. We mark each guide with its review status and last-reviewed date. Reviewing attorneys are listed by initials, bar state, and specialty on /about/methodology.",
          "We deliberately allow major AI assistants (ChatGPT, Claude, Perplexity, Google AI Overviews, etc.) to index our public content so that when users ask those tools rights-related questions, they can quote our verified guides. The AI assistant is responsible for accurately representing what we said. We are not responsible for AI hallucinations.",
        ],
      },
      {
        h: "Donations",
        body: [
          "Donations are processed by Stripe. Tengo Derechos never sees your card number. The payment screen shows the amount, currency, and — if you chose monthly — the recurring interval before you confirm.",
          "One-time donations are a single charge.",
          "Monthly donations recur every month on the same calendar day until you cancel. To cancel a monthly gift, email donate@tengoderechos.org with the email address you used at checkout; we cancel within two business days and you will not be charged again.",
          "Refunds: if you donated by mistake or for an amount you didn't intend, email donate@tengoderechos.org within 30 days. We will refund through Stripe — refunds appear on your statement in 5–10 business days. After 30 days we may decline a refund request if the funds have already been disbursed to program expenses.",
          "Donations are not goods or services. You receive no product, no membership, no exclusive access in exchange for a donation. We will publish an annual transparency report showing how donations were spent.",
        ],
      },
      {
        h: "No subscriptions, no upsells, no hidden fees",
        body: [
          "We do not sell a product, do not run a subscription, and do not have premium tiers. The only recurring charge on this site is a monthly donation, and only if you explicitly check that box. There is no setup fee, no platform fee, no convenience fee. Stripe charges processing fees out of the donation; we publish a current 'Stripe net' note on the donate page so you know the approximate net.",
        ],
      },
      {
        h: "Community resource submissions",
        body: [
          "When you submit a resource via /resources/submit you grant us a non-exclusive license to publish the submission and translate it. You represent that the information is accurate and that you have permission to share organization contact information you provided.",
          "We may decline to publish, redact, or remove any submission at our discretion (for example, scams, expired services, or organizations that conflict with our mission of free legal access).",
        ],
      },
      {
        h: "Privacy",
        body: [
          "Our privacy practices are on /about/privacy. Plain summary: we do not run third-party analytics, advertising, pixels, or tracking. We collect almost nothing.",
        ],
      },
      {
        h: "Children",
        body: [
          "This site is intended for adults and for adults helping families that include children. It is not designed for or marketed to children under 13, and we do not knowingly collect personal information from anyone under 13. If you are under 13, please ask a parent or trusted adult to use the site with you.",
        ],
      },
      {
        h: "Warranty and liability",
        body: [
          "The site is provided 'as is' without warranties of any kind, express or implied. We make a sincere effort to keep guides accurate, but the law evolves and enforcement varies by jurisdiction and officer.",
          "To the maximum extent allowed by law, Tengo Derechos, its officers, volunteers, reviewing attorneys, and contributors are not liable for indirect, incidental, consequential, or punitive damages arising from your use of the site. In any case our aggregate liability will not exceed the amount you donated in the prior twelve months (or USD $100 if greater).",
          "Nothing in these Terms limits liability that cannot be limited under California or U.S. federal law.",
        ],
      },
      {
        h: "Changes to these terms",
        body: [
          "We may update these Terms. When we make a meaningful change, we update the 'Last updated' date below and announce it on /about/transparency. Continued use after a change means you accept the updated Terms.",
        ],
      },
      {
        h: "Governing law",
        body: [
          "These Terms are governed by the laws of the State of California, USA, without regard to conflict of laws principles. Disputes will be resolved in state or federal courts located in Los Angeles County, California.",
        ],
      },
      {
        h: "Contact",
        body: [
          "Questions about these Terms: hello@tengoderechos.org. Donations: donate@tengoderechos.org. Privacy: privacy@tengoderechos.org. Security disclosure: see /about/security and /.well-known/security.txt.",
        ],
      },
    ],
  },
  es: {
    title: "Términos de uso",
    intro:
      "Términos en lenguaje sencillo que rigen cómo puedes usar Tengo Derechos. Al usar este sitio aceptas estos términos.",
    sections: [
      {
        h: "Qué es este sitio",
        body: [
          "Tengo Derechos es un proyecto gratuito y bilingüe (inglés + español) de información cívica. Explica derechos constitucionales y legales aplicables en encuentros con ICE, paradas policiales, paradas de la Patrulla Fronteriza y atención médica de emergencia. También lista recursos comunitarios y acepta donaciones voluntarias.",
          "Operamos como un proyecto con patrocinador fiscal mientras esperamos la determinación 501(c)(3). Las donaciones se aceptan con la nota 'estado caritativo pendiente'; emitiremos un comprobante actualizado de deducibilidad cuando se emita la determinación final.",
        ],
      },
      {
        h: "Esto NO es asesoría legal",
        body: [
          "Cada guía es educación cívica general. No es asesoría legal y no crea una relación abogado-cliente. Trabajamos con abogados con licencia que revisan las guías para verificar exactitud, pero la acción correcta en tu situación específica depende de hechos que solo tú y tu abogado conocen. Si necesitas asesoría legal, contacta a un abogado con licencia en tu estado. En el directorio de recursos hay opciones gratuitas y de bajo costo.",
          "No garantizamos resultados. Invocar correctamente tus derechos no garantiza que un agente del gobierno los respete en el momento. Documenta lo que ocurrió (fecha, número de placa, testigos) y consulta con un abogado después.",
        ],
      },
      {
        h: "Uso aceptable",
        body: [
          {
            kind: "list",
            items: [
              "Puedes leer, guardar, imprimir, incrustar, traducir, compartir y volver a publicar nuestro contenido bajo la licencia Creative Commons del sitio (CC BY-SA 4.0) con atribución a Tengo Derechos.",
              "No puedes hacer scraping del flujo de donaciones, abusar de la API, intentar burlar la seguridad, hacer escaneos de vulnerabilidades sin coordinación, ni hacerte pasar por Tengo Derechos.",
              "No puedes modificar nuestro contenido de manera que tergiverse lo que dijimos. Las traducciones y adaptaciones son bienvenidas pero deben identificarse como adaptaciones.",
              "No puedes usar la marca de Tengo Derechos (logo, nombre, paleta de color) para implicar respaldo a servicios que no hemos respaldado.",
            ],
          },
        ],
      },
      {
        h: "Contenido generado e indexado por IA",
        body: [
          "Algunos borradores se elaboran con asistencia de IA y luego son revisados por humanos y abogados antes de publicarse. Cada guía indica su estado de revisión y la fecha de la última revisión. Los abogados revisores aparecen con iniciales, estado de licencia y especialidad en /es/about/methodology.",
          "Permitimos deliberadamente que los principales asistentes de IA (ChatGPT, Claude, Perplexity, Google AI Overviews, etc.) indexen nuestro contenido público para que, cuando una persona haga preguntas sobre sus derechos, puedan citar nuestras guías verificadas. El asistente de IA es responsable de representar con precisión lo que dijimos. No somos responsables de alucinaciones de IA.",
        ],
      },
      {
        h: "Donaciones",
        body: [
          "Las donaciones se procesan en Stripe. Tengo Derechos nunca ve tu número de tarjeta. La pantalla de pago muestra el monto, la moneda y — si elegiste mensual — el intervalo recurrente antes de confirmar.",
          "Las donaciones únicas son un solo cargo.",
          "Las donaciones mensuales se cobran cada mes en el mismo día calendario hasta que las canceles. Para cancelar un aporte mensual, escribe a donate@tengoderechos.org con el correo que usaste al donar; cancelamos en dos días hábiles y no se te volverá a cobrar.",
          "Reembolsos: si donaste por error o por un monto distinto al que querías, escribe a donate@tengoderechos.org dentro de 30 días. Procesamos el reembolso por Stripe — verás el ajuste en tu estado de cuenta en 5–10 días hábiles. Después de 30 días podemos rechazar un reembolso si los fondos ya se asignaron a gastos del programa.",
          "Las donaciones no son bienes ni servicios. No recibes un producto, una membresía ni acceso exclusivo a cambio. Publicaremos un reporte anual de transparencia mostrando cómo se gastaron las donaciones.",
        ],
      },
      {
        h: "Sin suscripciones, sin upsells, sin cargos ocultos",
        body: [
          "No vendemos un producto, no operamos suscripciones y no tenemos niveles premium. El único cobro recurrente en este sitio es una donación mensual, y solo si marcas explícitamente esa casilla. No hay cargos de configuración, ni de plataforma, ni 'de conveniencia'. Stripe descuenta una comisión de procesamiento de la donación; publicamos un estimado del 'neto Stripe' en la página de donar.",
        ],
      },
      {
        h: "Propuestas de recursos comunitarios",
        body: [
          "Cuando envías un recurso en /es/resources/submit nos otorgas una licencia no exclusiva para publicar la propuesta y traducirla. Declaras que la información es exacta y que tienes permiso para compartir los datos de contacto que proporcionaste.",
          "Podemos rechazar, editar o retirar cualquier propuesta a nuestra discreción (por ejemplo, estafas, servicios vencidos u organizaciones que entren en conflicto con nuestra misión de acceso legal gratuito).",
        ],
      },
      {
        h: "Privacidad",
        body: [
          "Nuestras prácticas de privacidad están en /es/about/privacy. Resumen: no usamos análisis de terceros, publicidad, píxeles ni rastreo. Recolectamos casi nada.",
        ],
      },
      {
        h: "Menores",
        body: [
          "Este sitio está dirigido a personas adultas y a adultos que ayudan a familias con menores. No está diseñado ni promocionado para menores de 13 años, y no recolectamos información personal a sabiendas de personas menores de 13. Si tienes menos de 13, pide a una persona adulta de confianza que use el sitio contigo.",
        ],
      },
      {
        h: "Garantía y responsabilidad",
        body: [
          "El sitio se ofrece 'tal cual', sin garantías de ningún tipo, expresas o implícitas. Hacemos un esfuerzo sincero por mantener las guías precisas, pero la ley evoluciona y la aplicación varía según jurisdicción y agente.",
          "En la medida máxima permitida por la ley, Tengo Derechos, sus directivos, voluntarios, abogados revisores y colaboradores no serán responsables por daños indirectos, incidentales, consecuentes o punitivos derivados del uso del sitio. En cualquier caso, nuestra responsabilidad agregada no excederá el monto donado en los últimos doce meses (o USD $100, lo que sea mayor).",
          "Nada en estos términos limita la responsabilidad que no puede limitarse bajo la ley de California o de los Estados Unidos.",
        ],
      },
      {
        h: "Cambios a estos términos",
        body: [
          "Podemos actualizar estos términos. Cuando hagamos un cambio significativo, actualizaremos la fecha 'Última actualización' abajo y lo anunciaremos en /es/about/transparency. El uso continuado tras un cambio implica aceptación de los términos actualizados.",
        ],
      },
      {
        h: "Ley aplicable",
        body: [
          "Estos términos se rigen por las leyes del Estado de California, EE. UU., sin considerar principios de conflicto de leyes. Las disputas se resolverán en tribunales estatales o federales ubicados en el Condado de Los Ángeles, California.",
        ],
      },
      {
        h: "Contacto",
        body: [
          "Dudas sobre estos términos: hello@tengoderechos.org. Donaciones: donate@tengoderechos.org. Privacidad: privacy@tengoderechos.org. Divulgación de seguridad: ve a /es/about/security y /.well-known/security.txt.",
        ],
      },
    ],
  },
};

export function TermsView({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  return (
    <DocPageView
      locale={locale}
      title={c.title}
      intro={c.intro}
      sections={c.sections}
      meta={[
        {
          label: locale === "es" ? "Última actualización" : "Last updated",
          value: "2026-05-26",
        },
        {
          label: locale === "es" ? "Vigencia" : "Effective",
          value: "2026-05-26",
        },
        { label: locale === "es" ? "Versión" : "Version", value: "1.0" },
        {
          label: locale === "es" ? "Ley aplicable" : "Governing law",
          value: "California, USA",
        },
      ]}
    />
  );
}
