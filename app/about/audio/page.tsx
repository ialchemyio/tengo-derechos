import { AboutAudioView } from "@/components/AboutAudioView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "About audio", alternates: languageAlternates("/about/audio") };

export default function Page() {
  return <AboutAudioView locale="en" />;
}
