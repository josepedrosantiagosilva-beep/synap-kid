import { pageUser } from "@/lib/page";
import Shell from "@/components/Shell";
import DeleteAccount from "@/components/DeleteAccount";
export default async function Page() {
  const u = await pageUser("RESPONSIBLE");
  return (<Shell><h1 className="mb-5 text-3xl font-extrabold">Minha conta</h1><div className="card mb-5 max-w-xl"><p><b>Nome:</b> {u.name}</p><p><b>E-mail:</b> {u.email}</p></div><DeleteAccount /></Shell>);
}
