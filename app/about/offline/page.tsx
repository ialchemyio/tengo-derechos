import { AboutOfflineView } from "@/components/AboutOfflineView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "How offline mode works", alternates: languageAlternates("/about/offline") };

export default function Page() {
  return <AboutOfflineView locale="en" />;
}
