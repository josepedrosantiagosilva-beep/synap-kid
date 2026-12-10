import { db } from "@/lib/db";
import { pageUser } from "@/lib/page";
import Shell from "@/components/Shell";
import ActivityLibrary from "@/components/ActivityLibrary";
export default async function Page() {
  const u = await pageUser("RESPONSIBLE");
  const kids = await db.child.findMany({ where: { deletedAt: null, responsibles: { some: { responsible: { userId: u.id } } } }, select: { id: true, name: true } });
  return (<Shell><h1 className="mb-1 text-3xl font-extrabold">Atividades educativas</h1><p className="mb-5 text-sm text-muted">Recursos educativos de apoio; não classificam o desempenho da criança.</p>
    {kids.length ? <ActivityLibrary kids={kids} /> : <p className="card">Cadastre uma criança para registrar atividades.</p>}</Shell>);
}
