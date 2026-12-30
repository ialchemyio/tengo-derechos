import { TeamView } from "@/components/TeamView";
import { languageAlternates } from "@/lib/seo";

export const metadata = { title: "Equipo y asesores", alternates: languageAlternates("/es/about/team") };

export default function Page() {
  return <TeamView locale="es" />;
}
