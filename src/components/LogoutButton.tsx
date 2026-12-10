"use client";
import { call } from "./client";
export default function LogoutButton() { return <button className="btn-ghost !min-h-[40px]" onClick={async () => { await call("/api/auth/logout", "POST", {}); location.href = "/"; }}>Sair</button>; }
