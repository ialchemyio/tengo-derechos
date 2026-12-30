import { EmbedIndexView } from "@/components/EmbedIndexView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Embed our guides",
  description:
    "Copy-paste iframes for partner organizations to embed Tengo Derechos rights guides on their own sites.",
  path: "/embed",
});

export default function Page() {
  return <EmbedIndexView locale="en" />;
}
