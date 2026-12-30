import { EmergencyHubView } from "@/components/EmergencyHubView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Emergency help",
  description: "Step-by-step emergency guides for families.",
  alternates: languageAlternates("/emergency"),
};

export default function Page() {
  return <EmergencyHubView locale="en" />;
}
