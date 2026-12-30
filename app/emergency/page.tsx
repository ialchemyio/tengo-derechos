import { EmergencyHubView } from "@/components/EmergencyHubView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Emergency help",
  description: "Step-by-step emergency guides for families.",
  path: "/emergency",
});

export default function Page() {
  return <EmergencyHubView locale="en" />;
}
