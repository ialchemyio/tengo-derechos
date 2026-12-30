import { notFound } from "next/navigation";
import { EmergencyGuideView } from "@/components/EmergencyGuideView";
import { getGuide } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Parada de tránsito",
  description: "Qué hacer durante una parada de policía.",
  path: "/es/emergency/police-stop",
});

export default function Page() {
  const guide = getGuide("police-stop");
  if (!guide) notFound();
  return <EmergencyGuideView guide={guide} locale="es" />;
}
