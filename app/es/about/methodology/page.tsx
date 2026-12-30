import { MethodologyView } from "@/components/MethodologyView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Metodología", path: "/es/about/methodology" });

export default function Page() {
  return <MethodologyView locale="es" />;
}
