import { AboutOfflineView } from "@/components/AboutOfflineView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "How offline mode works", path: "/about/offline" });

export default function Page() {
  return <AboutOfflineView locale="en" />;
}
