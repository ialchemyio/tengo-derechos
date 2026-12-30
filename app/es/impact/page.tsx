import { ImpactView } from "@/components/ImpactView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Impacto",
  description:
    "Lo que Tengo Derechos ha publicado hasta ahora. Cuentas en vivo de guías, atestaciones, grabaciones de audio, citas de fuente y contenido offline — artefactos auditables en disco.",
  path: "/es/impact",
});

export const dynamic = "force-dynamic";

export default function Page() {
  return <ImpactView locale="es" />;
}
