import { EmbedIndexView } from "@/components/EmbedIndexView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Embed our guides",
  description:
    "Copy-paste iframes for partner organizations to embed Tengo Derechos rights guides on their own sites.",
  alternates: languageAlternates("/embed"),
};

export default function Page() {
  return <EmbedIndexView locale="en" />;
}
