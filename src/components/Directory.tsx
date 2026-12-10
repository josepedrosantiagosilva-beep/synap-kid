"use client";
import { useEffect, useState } from "react";
import { call } from "./client";
export default function Directory({ canContact }: { canContact: boolean }) {
  const [items, setItems] = useState<any[] | null>(null); const [q, setQ] = useState({ specialty: "", city: "", state: "", modality: "", verified: "" }); const [msg, setMsg] = useState("");
  async function load() { const p = new URLSearchParams(Object.entries(q).filter(([, v]) => v)); try { setItems((await call(`/api/professionals?${p}`)).items); } catch (e: any) { setMsg(e.message); setItems([]); } }
  useEffect(() => { load(); }, []); // eslint-disable-line
  const set = (k: string) => (e: any) => setQ({ ...q, [k]: e.target.value });
  return (<div className="grid gap-5">
    <form onSubmit={(e) => { e.preventDefault(); load(); }} className="card grid gap-3 md:grid-cols-6" role="search">
      <label className="grid text-sm font-medium md:col-span-2">Especialidade<input className="field" value={q.specialty} onChange={set("specialty")} /></label>
      <label className="grid text-sm font-medium">Cidade<input className="field" value={q.city} onChange={set("city")} /></label>
      <label className="grid text-sm font-medium">UF<input className="field" maxLength={2} value={q.state} onChange={set("state")} /></label>
      <label className="grid text-sm font-medium">Modalidade<select className="field" value={q.modality} onChange={set("modality")}><option value="">Todas</option><option>Presencial</option><option>Online</option></select></label>
      <label className="grid text-sm font-medium">Verificação<select className="field" value={q.verified} onChange={set("verified")}><option value="">Todos</option><option value="1">Somente verificados</option></select></label>
      <button className="btn-primary md:col-span-6 w-fit">Buscar</button></form>
    <p role="status" className="text-sm text-green-700">{msg}</p>
    {items === null ? <p>Carregando…</p> : items.length === 0 ? <p className="card text-muted">Nenhum profissional encontrado.</p> :
      <div className="grid gap-4 md:grid-cols-2">{items.map((p) => (
        <article key={p.id} className="card"><div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-bold">{p.name}</h2><p className="text-sm text-muted">{p.specialty}</p></div>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${p.verified ? "bg-blue-100 text-brand-blue" : "bg-slate-100 text-muted"}`}>{p.verified ? "Verificado" : "Não verificado"}</span></div>
          {p.bio && <p className="mt-3 text-sm">{p.bio}</p>}
          <p className="mt-3 text-sm text-muted">{[p.city, p.state].filter(Boolean).join("/")} {p.modality && `· ${p.modality}`}</p>
          {p.education && <p className="text-sm text-muted">Formação: {p.education}</p>}{p.registryNumber && <p className="text-sm text-muted">Registro: {p.registryNumber}{p.verified ? "" : " (não conferido)"}</p>}
          {p.contactInfo && <p className="text-sm">Contato: {p.contactInfo}</p>}
          {canContact && <button className="btn-primary mt-4" onClick={async () => { try { await call(`/api/professionals/${p.id}/contact`, "POST", {}); setMsg("Solicitação enviada ao profissional."); } catch (e: any) { setMsg(e.message); } }}>Solicitar contato</button>}</article>))}</div>}
  </div>);
}
