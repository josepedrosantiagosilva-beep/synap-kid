import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Synap Kid — Cuidar, compreender e desenvolver.", description: "Plataforma de apoio a crianças com TEA, famílias e profissionais." };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="pt-BR"><body><a href="#main" className="sr-only focus:not-sr-only">Ir para o conteúdo</a>{children}</body></html>);
}
