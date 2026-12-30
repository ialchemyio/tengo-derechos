import { AboutAudioView } from "@/components/AboutAudioView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Sobre el audio", path: "/es/about/audio" });

export default function Page() {
  return <AboutAudioView locale="es" />;
}
