import { notFound } from "next/navigation";
import { EmergencyGuideView } from "@/components/EmergencyGuideView";
import { getGuide } from "@/lib/content";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Encuentro con la Patrulla Fronteriza",
  description: "Qué hacer durante un encuentro con la Patrulla Fronteriza.",
  alternates: languageAlternates("/es/emergency/border-patrol"),
};

export default function Page() {
  const guide = getGuide("border-patrol");
  if (!guide) notFound();
  return <EmergencyGuideView guide={guide} locale="es" />;
}
