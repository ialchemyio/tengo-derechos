import { DisclaimerView } from "@/components/DisclaimerView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Aviso legal", alternates: languageAlternates("/es/disclaimer") };

export default function Page() {
  return <DisclaimerView locale="es" />;
}
