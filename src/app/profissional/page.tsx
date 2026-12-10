import { db } from "@/lib/db";
import { pageUser } from "@/lib/page";
import Shell from "@/components/Shell";
import Tabs from "@/components/Tabs";
import Manager from "@/components/Manager";
import SingleForm from "@/components/SingleForm";
const LABEL: Record<string, string> = { UNVERIFIED: "Não verificado", PENDING: "Em análise", APPROVED: "Verificado", REJECTED: "Rejeitado" };
export default async function Page() {
  const u = await pageUser("PROFESSIONAL");
  const p = await db.professionalProfile.findUnique({ where: { userId: u.id } });
  if (!p) return <Shell><p>Perfil não encontrado.</p></Shell>;
  return (<Shell><h1 className="text-3xl font-extrabold">Olá, {u.name.split(" ")[0]}!</h1><p className="mb-5 mt-1 text-sm text-muted">Situação do perfil: <b>{LABEL[p.verification]}</b></p>
    <Tabs tabs={[
      { label: "Crianças autorizadas", content: <Manager endpoint="/api/professional/permissions" show={["child", "status", "canViewAchievements", "canViewObservations", "canViewActivities", "canViewRoutine"]} labels={{ status: "Situação", canViewAchievements: "Conquistas", canViewObservations: "Observações", canViewActivities: "Atividades", canViewRoutine: "Rotina" }} empty="Nenhum convite recebido."
        actions={[{ label: "Aceitar", body: { action: "accept" }, when: { field: "status", value: "PENDING" } }, { label: "Recusar", body: { action: "reject" }, when: { field: "status", value: "PENDING" } }]} links={[{ label: "Abrir acompanhamento", href: "/profissional/crianca/{childId}", when: { field: "status", value: "ACTIVE" } }]} /> },
      { label: "Meu perfil", content: <SingleForm endpoint="/api/professional/profile" initial={p} fields={[{ name: "specialty", label: "Especialidade" }, { name: "education", label: "Formação" }, { name: "registryNumber", label: "Registro profissional (ex.: CRP, CRFa, CREFITO)" }, { name: "city", label: "Cidade" }, { name: "state", label: "UF" }, { name: "modality", label: "Modalidade", type: "select", options: [["", "—"], ["Presencial", "Presencial"], ["Online", "Online"], ["Presencial e online", "Presencial e online"]] }, { name: "photoUrl", label: "Foto (link https)", type: "url" }, { name: "contactInfo", label: "Contato a divulgar" }, { name: "bio", label: "Apresentação", type: "textarea" }]} /> },
      { label: "Verificação", content: <div className="grid gap-3"><p className="text-sm text-muted">Preencha formação e registro no perfil e envie o link (https) de um documento comprobatório. Perfis sem aprovação aparecem como “Não verificado”.</p>
        {p.verification === "PENDING" || p.verification === "APPROVED" ? <p className="card">Situação: {LABEL[p.verification]}</p> : <SingleForm endpoint="/api/professional/verification" method="POST" submitLabel="Solicitar verificação" okMessage="Solicitação enviada." redirectTo="/profissional" fields={[{ name: "documentUrl", label: "Link do documento (https)", type: "url" }]} />}</div> },
    ]} /></Shell>);
}
