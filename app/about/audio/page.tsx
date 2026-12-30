import { AboutAudioView } from "@/components/AboutAudioView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "About audio", path: "/about/audio" });

export default function Page() {
  return <AboutAudioView locale="en" />;
}
