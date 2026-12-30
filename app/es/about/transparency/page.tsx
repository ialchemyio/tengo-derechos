import { TransparencyView } from "@/components/TransparencyView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Transparencia", alternates: languageAlternates("/es/about/transparency") };

export default function Page() {
  return <TransparencyView locale="es" />;
}
