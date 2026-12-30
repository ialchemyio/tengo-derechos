import { AccessibilityView } from "@/components/AccessibilityView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Accesibilidad", path: "/es/about/accessibility" });

export default function Page() {
  return <AccessibilityView locale="es" />;
}
