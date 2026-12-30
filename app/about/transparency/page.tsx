import { TransparencyView } from "@/components/TransparencyView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Transparency", alternates: languageAlternates("/about/transparency") };

export default function Page() {
  return <TransparencyView locale="en" />;
}
