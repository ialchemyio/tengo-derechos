import { SubmitResourceView } from "@/components/SubmitResourceView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Suggest a resource",
  robots: { index: false, follow: false },
  path: "/resources/submit",
});

export default function Page() {
  return <SubmitResourceView locale="en" />;
}
