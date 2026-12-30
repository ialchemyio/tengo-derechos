import { SubmitResourceView } from "@/components/SubmitResourceView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Sugerir un recurso",
  robots: { index: false, follow: false },
  path: "/es/resources/submit",
});

export default function Page() {
  return <SubmitResourceView locale="es" />;
}
