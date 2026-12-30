import { PrepareView } from "@/components/PrepareView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Plan familiar de emergencia",
  description:
    "Crea un plan privado e imprimible para tu familia. Ningún dato sale de tu navegador.",
  path: "/es/prepare",
});

export default function Page() {
  return <PrepareView locale="es" />;
}
