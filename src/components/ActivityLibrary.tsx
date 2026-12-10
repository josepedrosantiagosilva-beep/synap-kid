"use client";
import { useEffect, useState } from "react";
import { call } from "./client";
export default function ActivityLibrary({ kids }: { kids: { id: string; name: string }[] }) {
  const [items, setItems] = useState<any[] | null>(null); const [kid, setKid] = useState(kids[0]?.id ?? ""); const [cat, setCat] = useState(""); const [msg, setMsg] = useState("");
  useEffect(() => { call("/api/activities").then((r) => setItems(r.items)).catch((e) => setMsg(e.message)); }, []);
  const cats = Array.from(new Set((items ?? []).map((i) => i.category)));
  async function done(id: string) { try { await call(`/api/activities/${id}/complete`, "POST", { childId: kid }); setMsg("Atividade registrada no histórico."); } catch (e: any) { setMsg(e.message); } }
  return (<div className="grid gap-4">
    <div className="flex flex-wrap gap-3">
      <label className="grid text-sm font-medium">Criança<select className="field" value={kid} onChange={(e) => setKid(e.target.value)}>{kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select></label>
      <label className="grid text-sm font-medium">Categoria<select className="field" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">Todas</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></label></div>
    <p role="status" className="text-sm text-green-700">{msg}</p>
    {items === null ? <p>Carregando…</p> : items.length === 0 ? <p className="card text-muted">Nenhuma atividade publicada ainda.</p> :
      <div className="grid gap-4 md:grid-cols-2">{items.filter((i) => !cat || i.category === cat).map((a) => (
        <article key={a.id} className="card"><p className="text-xs font-bold uppercase text-brand-blue">{a.category}{a.ageRange ? ` · ${a.ageRange}` : ""}</p><h2 className="mt-1 text-lg font-bold">{a.title}</h2><p className="mt-2 text-sm">{a.description}</p>
          <p className="mt-3 text-sm text-muted"><b>Para o responsável:</b> {a.guardianInstructions}</p>
          <button className="btn-primary mt-4" disabled={!kid} onClick={() => done(a.id)}>Registrar como realizada</button></article>))}</div>}
  </div>);
}
