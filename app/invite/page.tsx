import { InviteSignView } from "@/components/InviteSignView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Print a welcome sign",
  description: "A free sign in Spanish and English for your church, clinic, shop or school, with a code that opens the rights guides.",
  path: "/invite",
});

export default function Page() {
  return <InviteSignView locale="en" />;
}
