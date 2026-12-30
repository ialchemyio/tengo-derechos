import { RightsHubView } from "@/components/RightsHubView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Know Your Rights", path: "/rights" });

export default function Page() {
  return <RightsHubView locale="en" />;
}
