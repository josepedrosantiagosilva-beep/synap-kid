import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { loginSchema } from "@/lib/validators";
import { createSession } from "@/lib/session";
import { checkOrigin, rateLimit, fail, ip } from "@/lib/security";
import { audit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  if (!checkOrigin(req)) return fail("Origem inválida", 403);
  if (!rateLimit(`login:${ip(req)}`, 8)) return fail("Muitas tentativas. Aguarde um minuto.", 429);
  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Credenciais inválidas", 401);
  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const ok = user && user.status === "ACTIVE" && (await bcrypt.compare(parsed.data.password, user.passwordHash));
  if (!ok) { await audit("auth.login_failed", undefined, { email: parsed.data.email }, ip(req)); return fail("Credenciais inválidas", 401); }
  await createSession(user.id);
  await audit("auth.login", user.id, undefined, ip(req));
  const redirect = user.role === "ADMIN" ? "/admin" : "/painel";
  return NextResponse.json({ ok: true, redirect });
}
