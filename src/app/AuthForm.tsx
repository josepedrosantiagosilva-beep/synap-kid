"use client";
import { useState } from "react";
import { FullLogo } from "@/components/Brand";
export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [role, setRole] = useState("RESPONSIBLE");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, any>;
    const body = mode === "login" ? { email: f.email, password: f.password } : { ...f, role, consent: f.consent === "on" };
    const r = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); setBusy(false);
    if (!r.ok) return setErr(j.error ?? "Erro inesperado");
    location.href = j.redirect;
  }
  return (
    <form onSubmit={submit} className="card mx-auto mt-10 grid max-w-md gap-4" noValidate>
      <FullLogo className="w-48" />
      <h1 className="text-2xl font-extrabold">{mode === "login" ? "Entrar" : "Criar conta"}</h1>
      {mode === "register" && (<>
        <label>Eu sou<select className="field mt-1" value={role} onChange={(e) => setRole(e.target.value)}><option value="RESPONSIBLE">Responsável</option><option value="PROFESSIONAL">Profissional</option></select></label>
        <label>Nome<input name="name" className="field mt-1" required autoComplete="name" /></label>
        {role === "PROFESSIONAL" && <label>Especialidade<input name="specialty" className="field mt-1" required /></label>}
      </>)}
      <label>E-mail<input name="email" type="email" className="field mt-1" required autoComplete="email" /></label>
      <label>Senha<input name="password" type="password" className="field mt-1" required minLength={mode === "register" ? 10 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
      {mode === "register" && <label className="flex gap-2 text-sm"><input type="checkbox" name="consent" required className="mt-1 h-5 w-5" />Li e aceito os Termos de Uso e a Política de Privacidade, e declaro ser o responsável legal por eventuais crianças cadastradas.</label>}
      {err && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-brand-red">{err}</p>}
      {mode === "login" && <a href="/recuperar-senha" className="text-sm underline">Esqueci minha senha</a>}
      <button className="btn-primary" disabled={busy}>{busy ? "Aguarde…" : mode === "login" ? "Entrar" : "Cadastrar"}</button>
    </form>
  );
}
