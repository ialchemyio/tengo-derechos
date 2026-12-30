import { PressView } from "@/components/PressView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Press", path: "/press" });

export default function Page() {
  return <PressView locale="en" />;
}
