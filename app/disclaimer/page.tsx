import { DisclaimerView } from "@/components/DisclaimerView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Disclaimer", path: "/disclaimer" });

export default function Page() {
  return <DisclaimerView locale="en" />;
}
