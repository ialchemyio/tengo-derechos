import { InviteSignView } from "@/components/InviteSignView";

export const metadata = {
  title: "Imprime un letrero de bienvenida",
  description: "Un letrero gratis en español e inglés para tu iglesia, clínica, tienda o escuela, con un código que abre las guías de derechos.",
  alternates: { canonical: "/es/invite", languages: { en: "/invite", es: "/es/invite", "x-default": "/es/invite" } },
};

export default function Page() {
  return <InviteSignView locale="es" />;
}
