import { notFound } from "next/navigation";
import { RightsTopicView } from "@/components/RightsTopicView";
import { getRightsTopic } from "@/lib/rights";
import { pageMetadata } from "@/lib/seo";

const topic = getRightsTopic("medical");

export const metadata = pageMetadata({ title: topic ? topic.title.es : "Derechos", description: topic?.intro.es, path: "/es/rights/medical" });

export default function Page() {
  if (!topic) notFound();
  return <RightsTopicView topic={topic} locale="es" />;
}
