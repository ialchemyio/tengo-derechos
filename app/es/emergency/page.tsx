import { EmergencyHubView } from "@/components/EmergencyHubView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Ayuda de emergencia",
  description: "Guías paso a paso para familias.",
  alternates: languageAlternates("/es/emergency"),
};

export default function Page() {
  return <EmergencyHubView locale="es" />;
}
