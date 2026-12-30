import { DonateView } from "@/components/DonateView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Donar",
  description: "Apoya a Tengo Derechos.",
  alternates: languageAlternates("/es/donate"),
};

export default function Page() {
  return <DonateView locale="es" />;
}
