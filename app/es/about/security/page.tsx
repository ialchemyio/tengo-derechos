import { SecurityView } from "@/components/SecurityView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Seguridad", alternates: languageAlternates("/es/about/security") };

export default function Page() {
  return <SecurityView locale="es" />;
}
