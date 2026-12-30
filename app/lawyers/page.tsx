import { LawyersView } from "@/components/LawyersView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Find a lawyer", path: "/lawyers" });

export default function Page() {
  return <LawyersView locale="en" />;
}
