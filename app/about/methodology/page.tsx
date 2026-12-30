import { MethodologyView } from "@/components/MethodologyView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Methodology", alternates: languageAlternates("/about/methodology") };

export default function Page() {
  return <MethodologyView locale="en" />;
}
