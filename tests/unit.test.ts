import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema } from "@/lib/validators";
import { canAddChild, historyCutoff, FREE_PLAN } from "@/lib/plans";
import { rateLimit } from "@/lib/security";

describe("validação de cadastro", () => {
  const base = { name: "Maria", email: "A@B.com", password: "senhasegura1", role: "RESPONSIBLE", consent: true };
  it("aceita dados válidos e normaliza e-mail", () => { const r = registerSchema.parse(base); expect(r.email).toBe("a@b.com"); });
  it("exige consentimento", () => expect(registerSchema.safeParse({ ...base, consent: false }).success).toBe(false));
  it("rejeita senha curta", () => expect(registerSchema.safeParse({ ...base, password: "curta" }).success).toBe(false));
  it("não permite criar ADMIN pelo cadastro", () => expect(registerSchema.safeParse({ ...base, role: "ADMIN" }).success).toBe(false));
  it("login exige e-mail válido", () => expect(loginSchema.safeParse({ email: "x", password: "y" }).success).toBe(false));
});
describe("planos", () => {
  it("limita crianças no plano gratuito", () => { expect(canAddChild(FREE_PLAN, 0)).toBe(true); expect(canAddChild(FREE_PLAN, 1)).toBe(false); });
  it("histórico gratuito é de 90 dias; premium sem limite", () => {
    const now = new Date("2026-12-01T00:00:00Z");
    expect(historyCutoff(FREE_PLAN, now)!.toISOString().slice(0, 10)).toBe("2026-09-02");
    expect(historyCutoff({ ...FREE_PLAN, extendedHistory: true }, now)).toBeNull();
  });
});
describe("rate limit", () => {
  it("bloqueia após o máximo", () => { for (let i = 0; i < 3; i++) expect(rateLimit("t1", 3)).toBe(true); expect(rateLimit("t1", 3)).toBe(false); });
});
