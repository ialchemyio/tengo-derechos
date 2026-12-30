import { AboutView } from "@/components/AboutView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "About", alternates: languageAlternates("/about") };

export default function Page() {
  return <AboutView locale="en" />;
}
