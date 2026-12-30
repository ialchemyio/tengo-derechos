import { LawyersView } from "@/components/LawyersView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Buscar abogado", path: "/es/lawyers" });

export default function Page() {
  return <LawyersView locale="es" />;
}
