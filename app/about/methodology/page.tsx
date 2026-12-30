import { MethodologyView } from "@/components/MethodologyView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Methodology", path: "/about/methodology" });

export default function Page() {
  return <MethodologyView locale="en" />;
}
