import { ResourcesPageView } from "@/components/ResourcesPageView";
import { languageAlternates } from "@/lib/seo";

export const metadata = {
  title: "Recursos comunitarios",
  description: "Encuentra ayuda legal, clínicas, líneas de ayuda y más.",
  alternates: languageAlternates("/es/resources"),
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <ResourcesPageView locale="es" searchParams={searchParams} />;
}
