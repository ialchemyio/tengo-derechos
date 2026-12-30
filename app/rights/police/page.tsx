import { notFound } from "next/navigation";
import { RightsTopicView } from "@/components/RightsTopicView";
import { getRightsTopic } from "@/lib/rights";
import { pageMetadata } from "@/lib/seo";

const topic = getRightsTopic("police");

export const metadata = pageMetadata({ title: topic ? topic.title.en : "Rights", description: topic?.intro.en, path: "/rights/police" });

export default function Page() {
  if (!topic) notFound();
  return <RightsTopicView topic={topic} locale="en" />;
}
