import { AboutView } from "@/components/AboutView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Sobre nosotros", alternates: languageAlternates("/es/about") };

export default function Page() {
  return <AboutView locale="es" />;
}
