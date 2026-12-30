import { MethodologyView } from "@/components/MethodologyView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Metodología", alternates: languageAlternates("/es/about/methodology") };

export default function Page() {
  return <MethodologyView locale="es" />;
}
