import { TransparencyView } from "@/components/TransparencyView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Transparency", path: "/about/transparency" });

export default function Page() {
  return <TransparencyView locale="en" />;
}
