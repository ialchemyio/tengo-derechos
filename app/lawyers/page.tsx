import { LawyersView } from "@/components/LawyersView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Find a lawyer", alternates: languageAlternates("/lawyers") };

export default function Page() {
  return <LawyersView locale="en" />;
}
