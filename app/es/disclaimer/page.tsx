import { DisclaimerView } from "@/components/DisclaimerView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Aviso legal", path: "/es/disclaimer" });

export default function Page() {
  return <DisclaimerView locale="es" />;
}
