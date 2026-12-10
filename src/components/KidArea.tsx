"use client";
import { useEffect, useState } from "react";
import { call } from "./client";
const EMOJI: Record<string, string> = { Comer: "🍽️", Beber: "🥤", "Beber água": "🥤", Água: "💧", Comida: "🍎", Dormir: "😴", Brincar: "🧸", Banheiro: "🚽", Dor: "🤕", Sim: "👍", Não: "👎", Ajuda: "🆘", Descansar: "🛋️", Feliz: "😊", Triste: "😢" };
const say = (t: string, on: boolean) => { if (on && "speechSynthesis" in window) { const u = new SpeechSynthesisUtterance(t); u.lang = "pt-BR"; speechSynthesis.cancel(); speechSynthesis.speak(u); } };
export default function KidArea({ childId, name }: { childId: string; name: string }) {
  const [tab, setTab] = useState<"rotina" | "falar" | "atividades">("rotina");
  const [routine, setRoutine] = useState<any[]>([]); const [cards, setCards] = useState<any[]>([]); const [acts, setActs] = useState<any[]>([]);
  const [seq, setSeq] = useState<any[]>([]); const [sound, setSound] = useState(true); const [big, setBig] = useState(false); const [msg, setMsg] = useState("");
  const E = `/api/children/${childId}`;
  const loadR = () => call(`${E}/routine`).then((r) => setRoutine(r.items)).catch((e) => setMsg(e.message));
  useEffect(() => { loadR(); call(`${E}/cards`).then((r) => setCards(r.items)); call("/api/activities").then((r) => setActs(r.items)); }, []); // eslint-disable-line
  const toggle = async (i: any) => { await call(`${E}/routine/${i.id}`, "PATCH", { done: !i.done }); if (!i.done) say(`${i.title}, feito!`, sound); loadR(); };
  const T = (k: typeof tab, l: string, c: string) => <button role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`btn !min-h-[56px] flex-1 text-lg ${tab === k ? `${c} text-white` : "bg-white shadow"}`}>{l}</button>;
  return (<div className="grid gap-5">
    <h1 className="text-3xl font-extrabold">Olá, {name}!</h1>
    <div role="tablist" className="flex gap-3">{T("rotina", "Minha rotina", "bg-brand-blue")}{T("falar", "Falar", "bg-brand-red")}{T("atividades", "Atividades", "bg-brand-yellow !text-ink")}</div>
    <div className="flex flex-wrap gap-4 text-sm"><label className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={sound} onChange={(e) => setSound(e.target.checked)} />Sons e voz</label><label className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={big} onChange={(e) => setBig(e.target.checked)} />Botões maiores</label></div>
    <p role="status" className="text-sm text-brand-red">{msg}</p>
    {tab === "rotina" && (routine.length === 0 ? <p className="card">Ainda não há tarefas.</p> : <ul className="grid gap-3">{routine.map((i) => (
      <li key={i.id}><button onClick={() => toggle(i)} aria-pressed={i.done} className={`card flex w-full items-center gap-4 text-left ${big ? "!p-8 text-2xl" : "text-lg"} ${i.done ? "opacity-60" : ""}`}>
        {i.imageUrl ? <img src={i.imageUrl} alt="" className="h-14 w-14 rounded-xl object-cover" /> : <span className="text-3xl" aria-hidden>{i.done ? "✅" : "⬜"}</span>}
        <span className="flex-1"><b>{i.time}</b> {i.title}</span>{i.imageUrl && <span aria-hidden>{i.done ? "✅" : "⬜"}</span>}</button></li>))}</ul>)}
    {tab === "falar" && (<>
      <div className="card min-h-[88px]" aria-live="polite"><p className="mb-2 text-sm text-muted">Minha mensagem</p><div className="flex flex-wrap gap-2">{seq.map((c, k) => <span key={k} className="rounded-2xl bg-soft px-3 py-2 text-xl">{EMOJI[c.label] ?? ""} {c.label}</span>)}</div>
        <div className="mt-3 flex gap-2"><button className="btn-primary" disabled={!seq.length} onClick={() => say(seq.map((c) => c.label).join(", "), sound)}>▶ Ouvir</button><button className="btn-ghost" onClick={() => setSeq(seq.slice(0, -1))}>Apagar último</button><button className="btn-ghost" onClick={() => setSeq([])}>Limpar</button></div></div>
      <div className={`grid gap-3 ${big ? "grid-cols-2" : "grid-cols-3 md:grid-cols-4"}`}>{cards.map((c) => (
        <button key={c.id} onClick={() => { setSeq([...seq, c]); say(c.label, sound); }} className="card flex flex-col items-center gap-2 !p-4 transition active:scale-95">
          {c.imageUrl ? <img src={c.imageUrl} alt="" className="h-16 w-16 object-cover" /> : <span className={big ? "text-6xl" : "text-4xl"} aria-hidden>{EMOJI[c.label] ?? "🔹"}</span>}<span className="font-bold">{c.label}</span></button>))}</div></>)}
    {tab === "atividades" && (acts.length === 0 ? <p className="card">Ainda não há atividades.</p> : <div className="grid gap-3">{acts.map((a) => (
      <div key={a.id} className="card flex items-center justify-between gap-3"><div><p className="text-lg font-bold">{a.title}</p><p className="text-sm text-muted">{a.description}</p></div>
        <button className="btn-primary" onClick={async () => { await call(`/api/activities/${a.id}/complete`, "POST", { childId }); say("Muito bem!", sound); setMsg(""); }}>Fiz!</button></div>))}</div>)}
  </div>);
}
