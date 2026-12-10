import Link from "next/link";
import { db } from "@/lib/db";
import Shell from "@/components/Shell";
export default async function Page({ searchParams }: { searchParams: { cat?: string } }) {
  const [cats, items] = await Promise.all([db.contentCategory.findMany({ orderBy: { name: "asc" } }), db.educationalContent.findMany({ where: { status: "PUBLISHED", ...(searchParams.cat && { categoryId: searchParams.cat }) }, include: { category: true }, orderBy: { publishedAt: "desc" } })]);
  return (<Shell><h1 className="text-3xl font-extrabold">Biblioteca informativa</h1>
    <p className="mb-5 mt-1 text-sm text-muted">Conteúdo educativo. Não substitui diagnóstico, prescrição ou atendimento profissional.</p>
    <div className="mb-5 flex flex-wrap gap-2"><Link href="/conteudos" className="btn-ghost !min-h-[40px]">Todos</Link>{cats.map((c) => <Link key={c.id} href={`/conteudos?cat=${c.id}`} className="btn-ghost !min-h-[40px]">{c.name}</Link>)}</div>
    {items.length === 0 ? <p className="card text-muted">Nenhum conteúdo publicado ainda.</p> : <div className="grid gap-5 md:grid-cols-2">{items.map((c) => (
      <article key={c.id} className="card"><p className="text-xs font-bold uppercase text-brand-blue">{c.category.name}</p><h2 className="mt-1 text-xl font-bold">{c.title}</h2>
        <p className="text-xs text-muted">{c.publishedAt?.toLocaleDateString("pt-BR")}{c.author ? ` · ${c.author}` : ""}</p>
        <p className="mt-3 whitespace-pre-line">{c.body}</p>{c.references && <p className="mt-3 whitespace-pre-line text-xs text-muted"><b>Referências:</b> {c.references}</p>}</article>))}</div>}</Shell>);
}
