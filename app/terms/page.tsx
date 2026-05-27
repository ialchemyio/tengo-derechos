import { TermsView } from "@/components/TermsView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "Plain-language Terms of Use for Tengo Derechos: how the site may be used, donation terms, AI disclosures, and governing law.",
  path: "/terms",
  locale: "en",
});

export default function Page() {
  return <TermsView locale="en" />;
}
