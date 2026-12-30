import { OpenSourceView } from "@/components/OpenSourceView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Open source", alternates: languageAlternates("/about/open-source") };

export default function Page() {
  return <OpenSourceView locale="en" />;
}
