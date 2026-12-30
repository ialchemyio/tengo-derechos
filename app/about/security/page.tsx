import { SecurityView } from "@/components/SecurityView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Security", alternates: languageAlternates("/about/security") };

export default function Page() {
  return <SecurityView locale="en" />;
}
