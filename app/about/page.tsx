import { AboutView } from "@/components/AboutView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "About", path: "/about" });

export default function Page() {
  return <AboutView locale="en" />;
}
