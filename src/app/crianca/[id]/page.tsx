import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { pageUser } from "@/lib/page";
import KidArea from "@/components/KidArea";
export default async function Page({ params }: { params: { id: string } }) {
  const u = await pageUser("RESPONSIBLE");
  const c = await db.child.findFirst({ where: { id: params.id, deletedAt: null, responsibles: { some: { responsible: { userId: u.id } } } } });
  if (!c) notFound();
  return (<main id="main" className="mx-auto max-w-3xl p-6"><Link href="/painel" className="text-sm text-muted underline">← Voltar ao painel do responsável</Link><div className="mt-4"><KidArea childId={c.id} name={c.name.split(" ")[0]} /></div></main>);
}
