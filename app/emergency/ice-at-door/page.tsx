import { EmergencyGuideView } from "@/components/EmergencyGuideView";
import { getGuide } from "@/lib/content";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "ICE at your door",
  description: "What to do if immigration officers come to your home.",
  path: "/emergency/ice-at-door",
});

export default function Page() {
  const guide = getGuide("ice-at-door");
  if (!guide) notFound();
  return <EmergencyGuideView guide={guide} locale="en" />;
}
