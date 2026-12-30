import { DonateView } from "@/components/DonateView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Donate",
  description: "Support bilingual emergency rights and resource information.",
  path: "/donate",
});

export default function Page() {
  return <DonateView locale="en" />;
}
