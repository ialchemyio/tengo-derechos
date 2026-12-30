import { RightsHubView } from "@/components/RightsHubView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Conoce tus derechos", path: "/es/rights" });

export default function Page() {
  return <RightsHubView locale="es" />;
}
