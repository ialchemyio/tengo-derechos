import { OpenSourceView } from "@/components/OpenSourceView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Código abierto", path: "/es/about/open-source" });

export default function Page() {
  return <OpenSourceView locale="es" />;
}
