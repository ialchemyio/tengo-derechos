import { PrivacyView } from "@/components/PrivacyView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Privacidad", alternates: languageAlternates("/es/about/privacy") };

export default function Page() {
  return <PrivacyView locale="es" />;
}
