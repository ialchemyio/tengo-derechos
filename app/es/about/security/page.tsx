import { SecurityView } from "@/components/SecurityView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Seguridad", path: "/es/about/security" });

export default function Page() {
  return <SecurityView locale="es" />;
}
