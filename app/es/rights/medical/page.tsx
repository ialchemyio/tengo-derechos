import { notFound } from "next/navigation";
import { RightsTopicView } from "@/components/RightsTopicView";
import { getRightsTopic } from "@/lib/rights";
import { languageAlternates } from "@/lib/seo";

const topic = getRightsTopic("medical");

export const metadata = { title: topic ? topic.title.es : "Derechos", alternates: languageAlternates("/es/rights/medical") };

export default function Page() {
  if (!topic) notFound();
  return <RightsTopicView topic={topic} locale="es" />;
}
