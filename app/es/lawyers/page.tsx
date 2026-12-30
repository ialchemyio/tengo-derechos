import { LawyersView } from "@/components/LawyersView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Buscar abogado", alternates: languageAlternates("/es/lawyers") };

export default function Page() {
  return <LawyersView locale="es" />;
}
