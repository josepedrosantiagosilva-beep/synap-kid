import { getCurrentUser } from "@/lib/session";
import Shell from "@/components/Shell";
import Directory from "@/components/Directory";
export default async function Page() {
  const u = await getCurrentUser();
  return (<Shell><h1 className="mb-1 text-3xl font-extrabold">Encontrar profissionais</h1><p className="mb-5 text-sm text-muted">Somente perfis com selo “Verificado” tiveram a documentação aprovada pela equipe.</p><Directory canContact={u?.role === "RESPONSIBLE"} /></Shell>);
}
