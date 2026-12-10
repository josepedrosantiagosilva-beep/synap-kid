"use client";
import { useCallback, useEffect, useState } from "react";
import { call, fmt, Inputs, collect, type Field } from "./client";
type Cond = { field: string; value: any };
type Props = {
  endpoint: string; show: string[]; fields?: Field[]; labels?: Record<string, string>; deletable?: boolean; submitLabel?: string; empty?: string;
  actions?: { label: string; body: any; method?: string; when?: Cond; confirm?: string }[];
  links?: { label: string; href: string; when?: Cond }[]; extra?: Record<string, any>;
};
const ok = (i: any, w?: Cond) => !w || i[w.field] === w.value;
export default function Manager({ endpoint, show, fields, labels = {}, deletable, submitLabel = "Adicionar", empty = "Nada por aqui ainda.", actions = [], links = [], extra }: Props) {
  const [items, setItems] = useState<any[] | null>(null); const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { try { setItems((await call(endpoint)).items); } catch (e: any) { setErr(e.message); setItems([]); } }, [endpoint]);
  useEffect(() => { load(); }, [load]);
  async function run(fn: () => Promise<any>, done?: string) { setErr(""); setMsg(""); setBusy(true); try { await fn(); if (done) setMsg(done); await load(); } catch (e: any) { setErr(e.message); } setBusy(false); }
  async function submit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); const f = e.currentTarget; await run(async () => { await call(endpoint, "POST", { ...collect(f, fields!), ...extra }); f.reset(); }, "Salvo com sucesso."); }
  return (
    <div className="grid gap-5">
      {fields && <form onSubmit={submit} className="card grid gap-3 md:grid-cols-2"><Inputs fields={fields} /><div className="md:col-span-2"><button className="btn-primary" disabled={busy}>{busy ? "Aguarde…" : submitLabel}</button></div></form>}
      <p role="status" className="text-sm text-green-700">{msg}</p>
      {err && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-brand-red">{err}</p>}
      {items === null ? <p className="text-muted">Carregando…</p> : items.length === 0 ? <p className="card text-muted">{empty}</p> : (
        <ul className="grid gap-3">{items.map((i) => (
          <li key={i.id} className="card flex flex-wrap items-start justify-between gap-3 !p-4">
            <div className="min-w-0 flex-1">
              <p className="font-bold">{fmt(i[show[0]])}</p>
              {show.slice(1).map((k) => i[k] != null && i[k] !== "" && <p key={k} className="whitespace-pre-line break-words text-sm text-muted">{labels[k] ? `${labels[k]}: ` : ""}{fmt(i[k])}</p>)}
            </div>
            <div className="flex flex-wrap gap-2">
              {links.filter((l) => ok(i, l.when)).map((l) => <a key={l.label} className="btn-ghost !min-h-[40px]" href={l.href.replace(/\{(\w+)\}/g, (_, k) => i[k])}>{l.label}</a>)}
              {actions.filter((a) => ok(i, a.when)).map((a) => <button key={a.label} disabled={busy} className="btn-ghost !min-h-[40px]" onClick={() => (!a.confirm || confirm(a.confirm)) && run(() => call(`${endpoint}/${i.id}`, a.method ?? "PATCH", a.body))}>{a.label}</button>)}
              {deletable && <button disabled={busy} className="btn-ghost !min-h-[40px] text-brand-red" onClick={() => confirm("Excluir este item?") && run(() => call(`${endpoint}/${i.id}`, "DELETE"))}>Excluir</button>}
            </div>
          </li>))}</ul>)}
    </div>
  );
}
