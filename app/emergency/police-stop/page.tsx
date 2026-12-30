import { EmergencyGuideView } from "@/components/EmergencyGuideView";
import { getGuide } from "@/lib/content";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Police traffic stop",
  description: "What to do during a traffic stop.",
  path: "/emergency/police-stop",
});

export default function Page() {
  const guide = getGuide("police-stop");
  if (!guide) notFound();
  return <EmergencyGuideView guide={guide} locale="en" />;
}
