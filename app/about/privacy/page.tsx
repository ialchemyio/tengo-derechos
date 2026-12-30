import { PrivacyView } from "@/components/PrivacyView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Privacy", path: "/about/privacy" });

export default function Page() {
  return <PrivacyView locale="en" />;
}
