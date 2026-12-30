import { PrepareView } from "@/components/PrepareView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Family preparedness plan",
  description:
    "Build a private, printable emergency plan for your family. No data leaves your browser.",
  path: "/prepare",
});

export default function Page() {
  return <PrepareView locale="en" />;
}
