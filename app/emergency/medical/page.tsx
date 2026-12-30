import { EmergencyGuideView } from "@/components/EmergencyGuideView";
import { getGuide } from "@/lib/content";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Medical help without insurance",
  description: "How to get medical care even without insurance.",
  path: "/emergency/medical",
});

export default function Page() {
  const guide = getGuide("medical");
  if (!guide) notFound();
  return <EmergencyGuideView guide={guide} locale="en" />;
}
