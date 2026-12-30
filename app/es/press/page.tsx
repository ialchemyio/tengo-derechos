import { PressView } from "@/components/PressView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Prensa", path: "/es/press" });

export default function Page() {
  return <PressView locale="es" />;
}
