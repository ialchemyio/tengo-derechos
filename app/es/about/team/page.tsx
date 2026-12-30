import { TeamView } from "@/components/TeamView";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Equipo y asesores", path: "/es/about/team" });

export default function Page() {
  return <TeamView locale="es" />;
}
