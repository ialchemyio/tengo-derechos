import { notFound } from "next/navigation";
import { RightsTopicView } from "@/components/RightsTopicView";
import { getRightsTopic } from "@/lib/rights";
import { languageAlternates } from "@/lib/seo";

const topic = getRightsTopic("immigration");

export const metadata = { title: topic ? topic.title.en : "Rights", alternates: languageAlternates("/rights/immigration") };

export default function Page() {
  if (!topic) notFound();
  return <RightsTopicView topic={topic} locale="en" />;
}
