import { OpenSourceView } from "@/components/OpenSourceView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Código abierto", alternates: languageAlternates("/es/about/open-source") };

export default function Page() {
  return <OpenSourceView locale="es" />;
}
