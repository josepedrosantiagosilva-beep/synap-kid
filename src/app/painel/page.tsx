import Link from "next/link";
import { db } from "@/lib/db";
import { pageUser } from "@/lib/page";
import Shell from "@/components/Shell";

export default async function Painel({ searchParams }: { searchParams: { c?: string } }) {
  const u = await pageUser("RESPONSIBLE");
  const kids = await db.child.findMany({ where: { deletedAt: null, responsibles: { some: { responsible: { userId: u.id } } } }, orderBy: { createdAt: "asc" } });
  const kid = kids.find((k) => k.id === searchParams.c) ?? kids[0];
  const [routine, ach, obs, acts] = kid ? await Promise.all([
    db.routineItem.findMany({ where: { routine: { childId: kid.id } }, orderBy: { position: "asc" }, take: 8 }),
    db.childAchievement.findMany({ where: { childId: kid.id }, orderBy: { date: "desc" }, take: 3 }),
    db.childObservation.findMany({ where: { childId: kid.id }, orderBy: { date: "desc" }, take: 3 }),
    db.childActivity.findMany({ where: { childId: kid.id }, orderBy: { date: "desc" }, take: 3 }),
  ]) : [[], [], [], []];
  const d = (x: Date) => x.toLocaleDateString("pt-BR");
  return (<Shell>
    <h1 className="text-3xl font-extrabold">Olá, {u.name.split(" ")[0]}!</h1>
    {!kid ? <div className="card mt-6"><p>Cadastre a primeira criança para começar.</p><Link href="/painel/criancas" className="btn-primary mt-4">Cadastrar criança</Link></div> : (<>
      <div className="mt-4 flex flex-wrap gap-2" aria-label="Crianças">{kids.map((k) => <Link key={k.id} href={`/painel?c=${k.id}`} className={`btn !min-h-[40px] ${k.id === kid.id ? "bg-brand-blue text-white" : "bg-white shadow-sm"}`}>{k.name.split(" ")[0]}</Link>)}</div>
      <section className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="card"><h2 className="font-bold">Rotina de hoje</h2>{routine.length ? <ul className="mt-3 grid gap-2">{routine.map((r) => <li key={r.id} className={r.done ? "text-muted line-through" : ""}>{r.time && <b>{r.time} </b>}{r.title}</li>)}</ul> : <p className="mt-2 text-muted">Nenhuma tarefa cadastrada.</p>}</div>
        <div className="card"><h2 className="font-bold">Últimas conquistas</h2>{ach.length ? <ul className="mt-3 grid gap-2">{ach.map((a) => <li key={a.id}>{a.title} <span className="text-sm text-muted">· {d(a.date)}</span></li>)}</ul> : <p className="mt-2 text-muted">Ainda sem registros.</p>}</div>
        <div className="card"><h2 className="font-bold">Últimas observações</h2>{obs.length ? <ul className="mt-3 grid gap-2">{obs.map((a) => <li key={a.id} className="line-clamp-2">{a.content} <span className="text-sm text-muted">· {d(a.date)}</span></li>)}</ul> : <p className="mt-2 text-muted">Ainda sem registros.</p>}</div>
        <div className="card"><h2 className="font-bold">Atividades recentes</h2>{acts.length ? <ul className="mt-3 grid gap-2">{acts.map((a) => <li key={a.id}>{a.title} <span className="text-sm text-muted">· {d(a.date)}</span></li>)}</ul> : <p className="mt-2 text-muted">Ainda sem registros.</p>}</div>
      </section>
      <section className="mt-6 flex flex-wrap gap-3" aria-label="Atalhos">
        <Link className="btn-primary" href={`/painel/crianca/${kid.id}`}>Acompanhamento</Link>
        <Link className="btn bg-brand-yellow text-ink" href={`/crianca/${kid.id}`}>Abrir área infantil</Link>
        <Link className="btn-ghost" href="/painel/atividades">Atividades educativas</Link>
        <Link className="btn-ghost" href="/profissionais">Encontrar profissionais</Link>
      </section></>)}
  </Shell>);
}
