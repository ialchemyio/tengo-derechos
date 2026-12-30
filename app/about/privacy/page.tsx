import { PrivacyView } from "@/components/PrivacyView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Privacy", alternates: languageAlternates("/about/privacy") };

export default function Page() {
  return <PrivacyView locale="en" />;
}
