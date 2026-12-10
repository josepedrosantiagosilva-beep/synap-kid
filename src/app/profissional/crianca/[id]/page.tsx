import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { pageUser } from "@/lib/page";
import Shell from "@/components/Shell";
import Manager from "@/components/Manager";
export default async function Page({ params }: { params: { id: string } }) {
  const u = await pageUser("PROFESSIONAL");
  // Autorização verificada no servidor: somente permissão ATIVA e somente os blocos liberados.
  const perm = await db.childProfessionalPermission.findFirst({ where: { childId: params.id, status: "ACTIVE", child: { deletedAt: null }, professional: { userId: u.id } }, include: { child: { select: { name: true } } } });
  if (!perm) notFound();
  const [ach, acts, routine] = await Promise.all([
    perm.canViewAchievements ? db.childAchievement.findMany({ where: { childId: perm.childId }, orderBy: { date: "desc" }, take: 100 }) : null,
    perm.canViewActivities ? db.childActivity.findMany({ where: { childId: perm.childId }, orderBy: { date: "desc" }, take: 100 }) : null,
    perm.canViewRoutine ? db.routineItem.findMany({ where: { routine: { childId: perm.childId } }, orderBy: { position: "asc" } }) : null,
  ]);
  const d = (x: Date) => x.toLocaleDateString("pt-BR");
  const Block = ({ t, rows }: { t: string; rows: string[] }) => <section className="card"><h2 className="font-bold">{t}</h2>{rows.length ? <ul className="mt-2 grid gap-1 text-sm">{rows.map((r, i) => <li key={i}>{r}</li>)}</ul> : <p className="mt-2 text-sm text-muted">Sem registros.</p>}</section>;
  return (<Shell><h1 className="text-3xl font-extrabold">{perm.child.name.split(" ")[0]}</h1><p className="mb-5 mt-1 text-sm text-muted">Você vê apenas o que o responsável compartilhou. O acesso pode ser revogado por ele a qualquer momento.</p>
    <div className="grid gap-5">
      {ach && <Block t="Conquistas" rows={ach.map((a) => `${d(a.date)} — ${a.title}${a.description ? `: ${a.description}` : ""}`)} />}
      {acts && <Block t="Atividades" rows={acts.map((a) => `${d(a.date)} — ${a.title}${a.notes ? `: ${a.notes}` : ""}`)} />}
      {routine && <Block t="Rotina" rows={routine.map((r) => `${r.time ?? ""} ${r.title}`.trim())} />}
      {perm.canViewObservations && <section><h2 className="mb-3 font-bold">Observações</h2><Manager endpoint={`/api/professional/children/${perm.childId}/observations`} show={["content", "date", "author"]} labels={{ author: "Registrado por" }} submitLabel="Registrar observação profissional" fields={[{ name: "content", label: "Observação", type: "textarea", required: true }, { name: "date", label: "Data", type: "date", today: true, required: true }]} /></section>}
    </div></Shell>);
}
