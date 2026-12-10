import { db } from "@/lib/db";
import { pageUser } from "@/lib/page";
import { planOf } from "@/lib/api";
import Shell from "@/components/Shell";
export default async function Page() {
  const u = await pageUser("RESPONSIBLE");
  const plan = await planOf(u.id);
  const n = await db.childResponsible.count({ where: { responsible: { userId: u.id }, child: { deletedAt: null } } });
  return (<Shell><h1 className="mb-5 text-3xl font-extrabold">Meu plano</h1>
    <div className="card max-w-xl"><p className="text-sm text-muted">Plano atual</p><p className="text-2xl font-extrabold">{plan.name}</p>
      <ul className="mt-4 grid gap-1"><li>Crianças: {n} de {plan.maxChildren}</li><li>Cartões personalizados: {plan.customCards ? "incluído" : "Premium"}</li><li>Histórico: {plan.extendedHistory ? "completo" : "últimos 90 dias na tela"}</li></ul>
      <p className="mt-4 text-sm text-muted">Seus registros nunca são apagados ao mudar de plano e a exportação é sempre completa. A contratação do Premium ainda não está disponível online (pagamento não integrado).</p></div></Shell>);
}
