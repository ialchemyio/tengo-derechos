import { PressView } from "@/components/PressView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Press", alternates: languageAlternates("/press") };

export default function Page() {
  return <PressView locale="en" />;
}
