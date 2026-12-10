import Link from "next/link";
import { BrandLink, FullLogo } from "@/components/Brand";
const features = [
  ["Rotina visual", "Sequências com imagens e horários, fáceis de acompanhar.", "bg-brand-red"],
  ["Comunicação por cartões", "Cartões visuais com áudio para apoiar a comunicação.", "bg-brand-yellow"],
  ["Acompanhamento", "Conquistas, observações e atividades em um só lugar.", "bg-brand-blue"],
  ["Profissionais verificados", "Compartilhe só o que quiser, com controle total.", "bg-brand-blue"],
];
export default function Home() {
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between p-6">
        <BrandLink />
        <nav className="flex gap-3"><Link className="btn-ghost" href="/login">Entrar</Link><Link className="btn-primary" href="/cadastro">Criar conta</Link></nav>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-6 pb-20">
        <section className="py-16 text-center">
          <h1 className="sr-only">Synap Kid — Cuidar, compreender e desenvolver.</h1>
          <FullLogo className="w-full max-w-xl" />
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">Ferramentas de organização e apoio para crianças com TEA, suas famílias e os profissionais que as acompanham.</p>
          <Link href="/cadastro" className="btn-primary mt-8">Começar gratuitamente</Link>
        </section>
        <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-4" aria-label="Funcionalidades">
          {features.map(([t, d, c]) => (
            <article key={t} className="card"><div className={`mb-4 h-3 w-12 rounded-full ${c}`} aria-hidden /><h2 className="text-lg font-bold">{t}</h2><p className="mt-2 text-muted">{d}</p></article>
          ))}
        </section>
        <p className="mt-10 text-center text-sm"><Link className="underline" href="/sobre">Sobre</Link> · <Link className="underline" href="/funcionalidades">Funcionalidades</Link> · <Link className="underline" href="/conteudos">Biblioteca</Link> · <Link className="underline" href="/profissionais">Profissionais</Link> · <Link className="underline" href="/termos">Termos</Link> · <Link className="underline" href="/privacidade">Privacidade</Link></p>
        <p className="mt-4 text-center text-sm text-muted">O Synap Kid é uma ferramenta de apoio e organização. Não realiza diagnóstico nem substitui o acompanhamento profissional.</p>
      </main>
    </>
  );
}
