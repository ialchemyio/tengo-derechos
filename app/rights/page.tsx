import { RightsHubView } from "@/components/RightsHubView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Know Your Rights", alternates: languageAlternates("/rights") };

export default function Page() {
  return <RightsHubView locale="en" />;
}
