import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import LogoutButton from "./LogoutButton";
import { BrandLink } from "./Brand";
const NAV: Record<string, [string, string][]> = {
  RESPONSIBLE: [["/painel", "Painel"], ["/painel/criancas", "Minhas crianças"], ["/painel/atividades", "Atividades"], ["/conteudos", "Biblioteca"], ["/profissionais", "Profissionais"], ["/painel/notificacoes", "Notificações"], ["/painel/plano", "Meu plano"], ["/painel/conta", "Minha conta"]],
  PROFESSIONAL: [["/profissional", "Painel"], ["/profissional/notificacoes", "Notificações"], ["/profissionais", "Diretório"]],
  ADMIN: [["/admin", "Administração"]],
};
export default async function Shell({ children }: { children: React.ReactNode }) {
  const u = await getCurrentUser();
  return (<>
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 p-4">
      <BrandLink />
      <nav aria-label="Principal" className="flex flex-wrap items-center gap-1 text-sm">{u && NAV[u.role].map(([h, l]) => <Link key={h} href={h} className="rounded-xl px-3 py-2 hover:bg-soft">{l}</Link>)}
        {u ? <LogoutButton /> : <><Link href="/login" className="btn-ghost !min-h-[40px]">Entrar</Link><Link href="/cadastro" className="btn-primary !min-h-[40px]">Criar conta</Link></>}</nav>
    </div></header>
    <main id="main" className="mx-auto max-w-6xl p-6">{children}</main></>);
}
