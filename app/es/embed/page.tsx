import { EmbedIndexView } from "@/components/EmbedIndexView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Integra nuestras guías",
  description:
    "Fragmentos iframe para que organizaciones aliadas integren las guías de Tengo Derechos en sus propios sitios.",
  alternates: languageAlternates("/es/embed"),
};

export default function Page() {
  return <EmbedIndexView locale="es" />;
}
