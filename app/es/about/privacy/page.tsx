import { PrivacyView } from "@/components/PrivacyView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Privacidad", path: "/es/about/privacy" });

export default function Page() {
  return <PrivacyView locale="es" />;
}
