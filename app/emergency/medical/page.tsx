import { EmergencyGuideView } from "@/components/EmergencyGuideView";
import { getGuide } from "@/lib/content";
import { notFound } from "next/navigation";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Medical help without insurance",
  description: "How to get medical care even without insurance.",
  alternates: languageAlternates("/emergency/medical"),
};

export default function Page() {
  const guide = getGuide("medical");
  if (!guide) notFound();
  return <EmergencyGuideView guide={guide} locale="en" />;
}
