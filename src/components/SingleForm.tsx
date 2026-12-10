"use client";
import { useState } from "react";
import { call, Inputs, collect, type Field } from "./client";
export default function SingleForm({ endpoint, method = "PATCH", fields, initial = {}, submitLabel = "Salvar", okMessage = "Salvo.", redirectTo, hidden }: { endpoint: string; method?: string; fields: Field[]; initial?: Record<string, any>; submitLabel?: string; okMessage?: string; redirectTo?: string; hidden?: Record<string, any> }) {
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setMsg(""); setBusy(true);
    try { await call(endpoint, method, { ...collect(e.currentTarget, fields), ...hidden }); setMsg(okMessage); if (redirectTo) location.href = redirectTo; } catch (x: any) { setErr(x.message); }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="card grid gap-3 md:grid-cols-2" key={JSON.stringify(initial)}>
      {fields.map((f) => <Prefilled key={f.name} f={f} v={initial[f.name]} />)}
      <div className="md:col-span-2 grid gap-2"><button className="btn-primary w-fit" disabled={busy}>{busy ? "Aguarde…" : submitLabel}</button>
        <p role="status" className="text-sm text-green-700">{msg}</p>{err && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-brand-red">{err}</p>}</div>
    </form>
  );
}
function Prefilled({ f, v }: { f: Field; v: any }) {
  const id = `s-${f.name}`; const t = f.type ?? "text";
  return (<label className="grid gap-1 text-sm font-medium" htmlFor={id}>{f.label}
    {t === "textarea" ? <textarea id={id} name={f.name} defaultValue={v ?? ""} className="field min-h-[96px]" />
      : t === "select" ? <select id={id} name={f.name} defaultValue={v ?? ""} className="field">{f.options!.map(([o, l]) => <option key={o} value={o}>{l}</option>)}</select>
      : <input id={id} name={f.name} type={t} defaultValue={v ?? ""} required={f.required} className="field" />}</label>);
}
