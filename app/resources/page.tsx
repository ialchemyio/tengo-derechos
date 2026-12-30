import { ResourcesPageView } from "@/components/ResourcesPageView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Community resources",
  description: "Find legal aid, clinics, hotlines, and more.",
  path: "/resources",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <ResourcesPageView locale="en" searchParams={searchParams} />;
}
