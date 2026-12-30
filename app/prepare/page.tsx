import { PrepareView } from "@/components/PrepareView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Family preparedness plan",
  description:
    "Build a private, printable emergency plan for your family. No data leaves your browser.",
  robots: { index: true, follow: true },
  alternates: languageAlternates("/prepare"),
};

export default function Page() {
  return <PrepareView locale="en" />;
}
