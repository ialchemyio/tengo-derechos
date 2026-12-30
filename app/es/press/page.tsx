import { PressView } from "@/components/PressView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Prensa", alternates: languageAlternates("/es/press") };

export default function Page() {
  return <PressView locale="es" />;
}
