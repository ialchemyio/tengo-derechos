import { HomeView } from "@/components/HomeView";
import { homeCard, languageAlternates } from "@/lib/seo";

export const metadata = { ...homeCard("en"), alternates: languageAlternates("/") };

export default function Page() {
  return <HomeView locale="en" />;
}
