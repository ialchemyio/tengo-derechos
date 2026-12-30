import { SubmitResourceView } from "@/components/SubmitResourceView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Suggest a resource",
  robots: { index: false, follow: false },
  alternates: languageAlternates("/resources/submit"),
};

export default function Page() {
  return <SubmitResourceView locale="en" />;
}
