import { HomeView } from "@/components/HomeView";
import { dict } from "@/lib/i18n";
import { homeCard } from "@/lib/seo";

export const metadata = {
  title: dict.es.metaHomeTitle,
  description: dict.es.metaHomeDesc,
  alternates: { canonical: "/es", languages: { en: "/", es: "/es", "x-default": "/es" } },
  ...homeCard("es"),
};

export default function Page() {
  return <HomeView locale="es" />;
}
