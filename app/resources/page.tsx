import { ResourcesPageView } from "@/components/ResourcesPageView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Community resources",
  description: "Find legal aid, clinics, hotlines, and more.",
  alternates: languageAlternates("/resources"),
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <ResourcesPageView locale="en" searchParams={searchParams} />;
}
