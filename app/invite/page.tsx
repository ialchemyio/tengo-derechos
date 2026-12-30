import { InviteSignView } from "@/components/InviteSignView";

export const metadata = {
  title: "Print a welcome sign",
  description: "A free sign in Spanish and English for your church, clinic, shop or school, with a code that opens the rights guides.",
  alternates: { canonical: "/invite", languages: { en: "/invite", es: "/es/invite", "x-default": "/es/invite" } },
};

export default function Page() {
  return <InviteSignView locale="en" />;
}
