import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { pageUser, iso } from "@/lib/page";
import Shell from "@/components/Shell";
import Tabs from "@/components/Tabs";
import Manager from "@/components/Manager";
import SingleForm from "@/components/SingleForm";

export default async function Page({ params }: { params: { id: string } }) {
  const u = await pageUser("RESPONSIBLE");
  const c = await db.child.findFirst({ where: { id: params.id, deletedAt: null, responsibles: { some: { responsible: { userId: u.id } } } } });
  if (!c) notFound();
  const E = `/api/children/${c.id}`;
  const rec = (k: string, fields: any[], show: string[], labels = {}) => <Manager endpoint={`${E}/records/${k}`} fields={fields} show={show} labels={labels} deletable />;
  const date = { name: "date", label: "Data", type: "date" as const, today: true, required: true };
  return (<Shell>
    <h1 className="text-3xl font-extrabold">{c.name}</h1>
    <p className="mb-5 mt-1 text-sm text-muted">Registros de organização e acompanhamento. Não são diagnóstico nem avaliação clínica.</p>
    <Tabs tabs={[
      { label: "Perfil", content: <div className="grid gap-4"><SingleForm endpoint={E} initial={{ name: c.name, birthDate: iso(c.birthDate), notes: c.notes, photoUrl: c.photoUrl, commPrefs: (c.commPrefs as any)?.text, routinePrefs: (c.routinePrefs as any)?.text }} fields={[{ name: "name", label: "Nome" }, { name: "birthDate", label: "Nascimento", type: "date" }, { name: "notes", label: "Informações relevantes", type: "textarea" }, { name: "photoUrl", label: "Foto (link https)", type: "url" }, { name: "commPrefs", label: "Preferências de comunicação" }, { name: "routinePrefs", label: "Preferências de rotina" }]} /><a className="btn-ghost w-fit" href={`${E}/export`}>Exportar todos os dados (JSON)</a></div> },
      { label: "Conquistas", content: rec("achievements", [{ name: "title", label: "Conquista", required: true }, date, { name: "description", label: "Descrição", type: "textarea" }, { name: "imageUrl", label: "Imagem (link https, opcional)", type: "url" }], ["title", "date", "description"]) },
      { label: "Observações", content: rec("observations", [{ name: "content", label: "Observação", type: "textarea", required: true }, date], ["content", "date", "author"], { author: "Registrado por" }) },
      { label: "Atividades", content: rec("activities", [{ name: "title", label: "Atividade realizada", required: true }, date, { name: "notes", label: "Observações", type: "textarea" }], ["title", "date", "notes"]) },
      { label: "Rotina", content: <div className="grid gap-4"><SingleForm endpoint={`${E}/routine/reset`} method="POST" fields={[]} submitLabel="Reiniciar o dia (desmarcar tudo)" redirectTo={`/painel/crianca/${c.id}`} /><Manager endpoint={`${E}/routine`} deletable fields={[{ name: "title", label: "Tarefa", required: true }, { name: "time", label: "Horário", type: "time" }, { name: "imageUrl", label: "Imagem (link https)", type: "url" }]} show={["title", "time", "done"]} labels={{ time: "Horário", done: "Concluída" }}
        actions={[{ label: "↑", body: { move: "up" } }, { label: "↓", body: { move: "down" } }, { label: "Concluir", body: { done: true }, when: { field: "done", value: false } }, { label: "Reabrir", body: { done: false }, when: { field: "done", value: true } }]} /></div> },
      { label: "Comunicação", content: <div className="grid gap-4"><Link className="btn bg-brand-yellow text-ink w-fit" href={`/crianca/${c.id}`}>Abrir cartões na área infantil</Link><Manager endpoint={`${E}/cards`} deletable fields={[{ name: "label", label: "Texto do cartão", required: true }, { name: "imageUrl", label: "Imagem (link https)", type: "url" }]} show={["label", "category"]} submitLabel="Criar cartão personalizado" /></div> },
      { label: "Profissionais", content: <div className="grid gap-4"><p className="text-sm text-muted">O profissional só vê o que você marcar. Você pode revogar a qualquer momento.</p><Manager endpoint={`${E}/permissions`} show={["professional", "specialty", "status", "canViewAchievements", "canViewObservations", "canViewActivities", "canViewRoutine"]} labels={{ specialty: "Especialidade", status: "Situação", canViewAchievements: "Conquistas", canViewObservations: "Observações", canViewActivities: "Atividades", canViewRoutine: "Rotina" }} submitLabel="Convidar profissional"
        fields={[{ name: "email", label: "E-mail do profissional na plataforma", type: "email", required: true }, { name: "canViewAchievements", label: "Compartilhar conquistas", type: "checkbox" }, { name: "canViewObservations", label: "Compartilhar observações (profissional também poderá registrar)", type: "checkbox" }, { name: "canViewActivities", label: "Compartilhar atividades", type: "checkbox" }, { name: "canViewRoutine", label: "Compartilhar rotina", type: "checkbox" }]}
        actions={[{ label: "Revogar acesso", body: { action: "revoke" }, confirm: "Revogar o acesso deste profissional?" }]} /></div> },
    ]} />
  </Shell>);
}
