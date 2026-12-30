import { EmbedIndexView } from "@/components/EmbedIndexView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Integra nuestras guías",
  description:
    "Fragmentos iframe para que organizaciones aliadas integren las guías de Tengo Derechos en sus propios sitios.",
  path: "/es/embed",
});

export default function Page() {
  return <EmbedIndexView locale="es" />;
}
