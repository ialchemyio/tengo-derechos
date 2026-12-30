import { InviteSignView } from "@/components/InviteSignView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Print a welcome sign",
  description: "A free sign in Spanish and English for your church, clinic, shop or school, with a code that opens the rights guides.",
  alternates: languageAlternates("/invite"),
};

export default function Page() {
  return <InviteSignView locale="en" />;
}
