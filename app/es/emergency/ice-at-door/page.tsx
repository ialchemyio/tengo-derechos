import { notFound } from "next/navigation";
import { EmergencyGuideView } from "@/components/EmergencyGuideView";
import { getGuide } from "@/lib/content";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "ICE en tu puerta",
  description: "Qué hacer si oficiales de inmigración llegan a tu casa.",
  alternates: languageAlternates("/es/emergency/ice-at-door"),
};

export default function Page() {
  const guide = getGuide("ice-at-door");
  if (!guide) notFound();
  return <EmergencyGuideView guide={guide} locale="es" />;
}
