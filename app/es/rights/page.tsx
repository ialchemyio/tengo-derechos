import { RightsHubView } from "@/components/RightsHubView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Conoce tus derechos", alternates: languageAlternates("/es/rights") };

export default function Page() {
  return <RightsHubView locale="es" />;
}
