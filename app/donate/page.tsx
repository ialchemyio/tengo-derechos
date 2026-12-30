import { DonateView } from "@/components/DonateView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Donate",
  description: "Support bilingual emergency rights and resource information.",
  alternates: languageAlternates("/donate"),
};

export default function Page() {
  return <DonateView locale="en" />;
}
