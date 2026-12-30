import { TeamView } from "@/components/TeamView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Team & advisors", alternates: languageAlternates("/about/team") };

export default function Page() {
  return <TeamView locale="en" />;
}
