"use client";
import { useState } from "react";
export default function Tabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [i, setI] = useState(0);
  return (<div>
    <div role="tablist" className="mb-5 flex flex-wrap gap-2">{tabs.map((t, k) => <button key={t.label} role="tab" aria-selected={k === i} onClick={() => setI(k)} className={`btn !min-h-[40px] ${k === i ? "bg-brand-blue text-white" : "bg-white shadow-sm"}`}>{t.label}</button>)}</div>
    <div role="tabpanel">{tabs[i].content}</div></div>);
}
