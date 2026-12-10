import { db } from "@/lib/db";
import { pageUser } from "@/lib/page";
import Shell from "@/components/Shell";
import Tabs from "@/components/Tabs";
import Manager from "@/components/Manager";
const status = { name: "status", label: "Situação", type: "select" as const, options: [["DRAFT", "Rascunho"], ["PUBLISHED", "Publicado"]] };
const pub = [{ label: "Publicar", body: { status: "PUBLISHED" }, when: { field: "status", value: "DRAFT" } }, { label: "Despublicar", body: { status: "DRAFT" }, when: { field: "status", value: "PUBLISHED" } }];
export default async function Page() {
  await pageUser("ADMIN");
  const [users, resp, pros, pending, kids, acts, conts] = await Promise.all([db.user.count(), db.user.count({ where: { role: "RESPONSIBLE" } }), db.user.count({ where: { role: "PROFESSIONAL" } }), db.professionalProfile.count({ where: { verification: "PENDING" } }), db.child.count({ where: { deletedAt: null } }), db.educationalActivity.count({ where: { status: "PUBLISHED" } }), db.educationalContent.count({ where: { status: "PUBLISHED" } })]);
  const stats: [string, number][] = [["Usuários", users], ["Responsáveis", resp], ["Profissionais", pros], ["Aguardando verificação", pending], ["Crianças (total)", kids], ["Atividades publicadas", acts], ["Conteúdos publicados", conts]];
  return (<Shell><h1 className="mb-5 text-3xl font-extrabold">Administração</h1>
    <section className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">{stats.map(([l, v]) => <div key={l} className="card !p-4"><p className="text-3xl font-extrabold text-brand-blue">{v}</p><p className="text-sm text-muted">{l}</p></div>)}</section>
    <p className="mb-5 text-sm text-muted">Por privacidade, o painel mostra apenas indicadores; registros de acompanhamento das crianças não são acessíveis à administração.</p>
    <Tabs tabs={[
      { label: "Verificações", content: <Manager endpoint="/api/admin/verifications" show={["name", "specialty", "registryNumber", "education", "documentUrl", "status", "reviewNote"]} actions={[{ label: "Aprovar", body: { action: "approve" }, when: { field: "status", value: "PENDING" } }, { label: "Rejeitar", body: { action: "reject", note: "Documentação insuficiente" }, when: { field: "status", value: "PENDING" } }]} /> },
      { label: "Usuários", content: <Manager endpoint="/api/admin/users" show={["name", "email", "role", "status", "plan"]} actions={[{ label: "Suspender", body: { status: "SUSPENDED" }, when: { field: "status", value: "ACTIVE" }, confirm: "Suspender este usuário?" }, { label: "Reativar", body: { status: "ACTIVE" }, when: { field: "status", value: "SUSPENDED" } }, { label: "→ Premium", body: { planCode: "PREMIUM" } }, { label: "→ Gratuito", body: { planCode: "FREE" } }]} /> },
      { label: "Conteúdos", content: <Manager endpoint="/api/admin/contents" deletable actions={pub} show={["title", "categoryName", "status", "author"]} fields={[{ name: "title", label: "Título", required: true }, { name: "categoryName", label: "Categoria", required: true }, { name: "author", label: "Autor ou fonte" }, status, { name: "body", label: "Texto (revisado por profissional qualificado)", type: "textarea", required: true }, { name: "references", label: "Referências", type: "textarea" }, { name: "imageUrl", label: "Imagem (https)", type: "url" }]} /> },
      { label: "Atividades", content: <Manager endpoint="/api/admin/activities" deletable actions={pub} show={["title", "category", "status", "ageRange"]} fields={[{ name: "title", label: "Nome", required: true }, { name: "category", label: "Categoria", required: true }, { name: "ageRange", label: "Faixa etária" }, status, { name: "description", label: "Descrição", type: "textarea", required: true }, { name: "guardianInstructions", label: "Instruções para o responsável", type: "textarea", required: true }, { name: "imageUrl", label: "Imagem (https)", type: "url" }]} /> },
      { label: "Categorias", content: <Manager endpoint="/api/admin/categories" deletable show={["name", "total"]} labels={{ total: "Conteúdos" }} fields={[{ name: "name", label: "Nome da categoria de conteúdo", required: true }]} /> },
      { label: "Planos", content: <Manager endpoint="/api/admin/plans" show={["name", "maxChildren", "customCards", "extendedHistory"]} labels={{ maxChildren: "Máx. de crianças", customCards: "Cartões personalizados", extendedHistory: "Histórico completo" }} actions={[{ label: "+1 criança", body: { maxChildrenDelta: 1 } }, { label: "−1 criança", body: { maxChildrenDelta: -1 } }, { label: "Alternar cartões", body: { toggle: "customCards" } }, { label: "Alternar histórico", body: { toggle: "extendedHistory" } }]} /> },
      { label: "Auditoria", content: <Manager endpoint="/api/admin/audit" show={["action", "createdAt", "actorId", "ip"]} /> },
    ]} /></Shell>);
}
