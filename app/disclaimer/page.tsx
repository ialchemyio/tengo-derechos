import { DisclaimerView } from "@/components/DisclaimerView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Disclaimer", alternates: languageAlternates("/disclaimer") };

export default function Page() {
  return <DisclaimerView locale="en" />;
}
