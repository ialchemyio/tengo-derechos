import { SubmitResourceView } from "@/components/SubmitResourceView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Sugerir un recurso",
  robots: { index: false, follow: false },
  alternates: languageAlternates("/es/resources/submit"),
};

export default function Page() {
  return <SubmitResourceView locale="es" />;
}
