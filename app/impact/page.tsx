import { ImpactView } from "@/components/ImpactView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Impact",
  description:
    "What Tengo Derechos has shipped so far. Live counts of guides, attestations, audio clips, source citations, and offline-ready content — auditable artifacts on disk.",
  alternates: languageAlternates("/impact"),
};

export const dynamic = "force-dynamic";

export default function Page() {
  return <ImpactView locale="en" />;
}
