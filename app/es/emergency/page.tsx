import { EmergencyHubView } from "@/components/EmergencyHubView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Ayuda de emergencia",
  description: "Guías paso a paso para familias.",
  path: "/es/emergency",
});

export default function Page() {
  return <EmergencyHubView locale="es" />;
}
