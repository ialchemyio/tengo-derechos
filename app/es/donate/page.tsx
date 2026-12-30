import { DonateView } from "@/components/DonateView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Donar",
  description: "Apoya a Tengo Derechos.",
  path: "/es/donate",
});

export default function Page() {
  return <DonateView locale="es" />;
}
