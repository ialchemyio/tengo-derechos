import { AccessibilityView } from "@/components/AccessibilityView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Accessibility", alternates: languageAlternates("/about/accessibility") };

export default function Page() {
  return <AccessibilityView locale="en" />;
}
