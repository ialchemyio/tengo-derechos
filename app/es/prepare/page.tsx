import { PrepareView } from "@/components/PrepareView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Plan familiar de emergencia",
  description:
    "Crea un plan privado e imprimible para tu familia. Ningún dato sale de tu navegador.",
  robots: { index: true, follow: true },
  alternates: languageAlternates("/es/prepare"),
};

export default function Page() {
  return <PrepareView locale="es" />;
}
