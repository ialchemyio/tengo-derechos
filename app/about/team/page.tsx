import { TeamView } from "@/components/TeamView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Team & advisors", path: "/about/team" });

export default function Page() {
  return <TeamView locale="en" />;
}
