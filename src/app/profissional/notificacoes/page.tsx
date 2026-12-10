import { pageUser } from "@/lib/page";
import Shell from "@/components/Shell";
import Manager from "@/components/Manager";
export default async function Page() {
  await pageUser("PROFESSIONAL");
  return (<Shell><h1 className="mb-5 text-3xl font-extrabold">Notificações</h1>
    <Manager endpoint="/api/notifications" show={["title", "body", "createdAt", "status"]} labels={{ status: "Situação" }} actions={[{ label: "Marcar como lida", body: {}, when: { field: "status", value: "nova" } }]} empty="Sem notificações." /></Shell>);
}
