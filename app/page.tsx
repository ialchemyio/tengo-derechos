import { HomeView } from "@/components/HomeView";
import { homeCard } from "@/lib/seo";

export const metadata = homeCard("en");

export default function Page() {
  return <HomeView locale="en" />;
}
