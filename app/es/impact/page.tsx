import { ImpactView } from "@/components/ImpactView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Impacto",
  description:
    "Lo que Tengo Derechos ha publicado hasta ahora. Cuentas en vivo de guías, atestaciones, grabaciones de audio, citas de fuente y contenido offline — artefactos auditables en disco.",
  alternates: languageAlternates("/es/impact"),
};

export const dynamic = "force-dynamic";

export default function Page() {
  return <ImpactView locale="es" />;
}
