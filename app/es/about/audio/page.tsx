import { AboutAudioView } from "@/components/AboutAudioView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Sobre el audio", alternates: languageAlternates("/es/about/audio") };

export default function Page() {
  return <AboutAudioView locale="es" />;
}
