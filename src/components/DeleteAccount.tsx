"use client";
import { useState } from "react";
import { call } from "./client";
export default function DeleteAccount() {
  const [pw, setPw] = useState(""); const [err, setErr] = useState("");
  return (<div className="card max-w-xl grid gap-3"><h2 className="font-bold text-brand-red">Solicitar exclusão da conta</h2>
    <p className="text-sm text-muted">Sua conta e os dados das crianças sem outro responsável serão desativados. Exporte os dados antes, na página de cada criança.</p>
    <label className="grid gap-1 text-sm font-medium">Confirme sua senha<input type="password" className="field" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
    {err && <p role="alert" className="text-sm text-brand-red">{err}</p>}
    <button className="btn bg-brand-red text-white w-fit" onClick={async () => { if (!confirm("Esta ação não pode ser desfeita. Continuar?")) return; try { await call("/api/account", "DELETE", { password: pw }); location.href = "/"; } catch (e: any) { setErr(e.message); } }}>Excluir minha conta</button></div>);
}
