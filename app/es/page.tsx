import { HomeView } from "@/components/HomeView";
import { dict } from "@/lib/i18n";
import { homeCard, languageAlternates } from "@/lib/seo";

export const metadata = {
  title: dict.es.metaHomeTitle,
  description: dict.es.metaHomeDesc,
  alternates: languageAlternates("/es"),
  ...homeCard("es"),
};

export default function Page() {
  return <HomeView locale="es" />;
}
