export async function call(url: string, method = "GET", body?: unknown) {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? "Erro inesperado");
  return j;
}
export type Field = { name: string; label: string; type?: "text" | "textarea" | "date" | "time" | "select" | "checkbox" | "url" | "password" | "email"; options?: string[][]; required?: boolean; today?: boolean };
export const fmt = (v: any) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v) ? new Date(v).toLocaleDateString("pt-BR") : typeof v === "boolean" ? (v ? "Sim" : "Não") : v);
export function Inputs({ fields }: { fields: Field[] }) {
  return (<>{fields.map((f) => {
    const id = `f-${f.name}`; const t = f.type ?? "text";
    if (t === "checkbox") return <label key={f.name} className="flex items-center gap-2 text-sm"><input id={id} name={f.name} type="checkbox" className="h-5 w-5" />{f.label}</label>;
    return (<label key={f.name} className="grid gap-1 text-sm font-medium" htmlFor={id}>{f.label}
      {t === "textarea" ? <textarea id={id} name={f.name} className="field min-h-[96px]" required={f.required} />
        : t === "select" ? <select id={id} name={f.name} className="field">{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        : <input id={id} name={f.name} type={t} className="field" required={f.required} defaultValue={f.today ? new Date().toISOString().slice(0, 10) : undefined} />}
    </label>);
  })}</>);
}
export function collect(form: HTMLFormElement, fields: Field[]) {
  const fd = new FormData(form); const out: Record<string, any> = {};
  for (const f of fields) { const v = fd.get(f.name); if (f.type === "checkbox") out[f.name] = v === "on"; else if (typeof v === "string" && v.trim() !== "") out[f.name] = v.trim(); }
  return out;
}
