import { AboutView } from "@/components/AboutView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Sobre nosotros", path: "/es/about" });

export default function Page() {
  return <AboutView locale="es" />;
}
