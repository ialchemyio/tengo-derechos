import { AccessibilityView } from "@/components/AccessibilityView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Accesibilidad", alternates: languageAlternates("/es/about/accessibility") };

export default function Page() {
  return <AccessibilityView locale="es" />;
}
