import { TransparencyView } from "@/components/TransparencyView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Transparencia", path: "/es/about/transparency" });

export default function Page() {
  return <TransparencyView locale="es" />;
}
