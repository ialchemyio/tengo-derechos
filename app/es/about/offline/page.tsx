import { AboutOfflineView } from "@/components/AboutOfflineView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Cómo funciona sin conexión", alternates: languageAlternates("/es/about/offline") };

export default function Page() {
  return <AboutOfflineView locale="es" />;
}
