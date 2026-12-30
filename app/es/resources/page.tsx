import { ResourcesPageView } from "@/components/ResourcesPageView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Recursos comunitarios",
  description: "Encuentra ayuda legal, clínicas, líneas de ayuda y más.",
  path: "/es/resources",
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <ResourcesPageView locale="es" searchParams={searchParams} />;
}
