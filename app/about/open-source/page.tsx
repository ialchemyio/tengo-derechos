import { OpenSourceView } from "@/components/OpenSourceView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Open source", path: "/about/open-source" });

export default function Page() {
  return <OpenSourceView locale="en" />;
}
