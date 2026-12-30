import { HomeView } from "@/components/HomeView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { alternates: languageAlternates("/") };

export default function Page() {
  return <HomeView locale="en" />;
}
