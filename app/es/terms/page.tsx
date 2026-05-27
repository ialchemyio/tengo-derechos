import { TermsView } from "@/components/TermsView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Términos de uso",
  description:
    "Términos de uso en lenguaje sencillo de Tengo Derechos: cómo se puede usar el sitio, condiciones de donación, divulgaciones de IA y ley aplicable.",
  path: "/es/terms",
  locale: "es",
});

export default function Page() {
  return <TermsView locale="es" />;
}
