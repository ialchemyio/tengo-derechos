import { AboutOfflineView } from "@/components/AboutOfflineView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Cómo funciona sin conexión", path: "/es/about/offline" });

export default function Page() {
  return <AboutOfflineView locale="es" />;
}
