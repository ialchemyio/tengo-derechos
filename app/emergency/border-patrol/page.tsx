import { EmergencyGuideView } from "@/components/EmergencyGuideView";
import { getGuide } from "@/lib/content";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Border Patrol encounter",
  description: "What to do during a Border Patrol encounter.",
  path: "/emergency/border-patrol",
});

export default function Page() {
  const guide = getGuide("border-patrol");
  if (!guide) notFound();
  return <EmergencyGuideView guide={guide} locale="en" />;
}
