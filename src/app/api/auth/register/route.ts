import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { registerSchema } from "@/lib/validators";
import { createSession } from "@/lib/session";
import { checkOrigin, rateLimit, fail, ip } from "@/lib/security";
import { audit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  if (!checkOrigin(req)) return fail("Origem inválida", 403);
  if (!rateLimit(`reg:${ip(req)}`, 5)) return fail("Muitas tentativas. Aguarde um minuto.", 429);
  const parsed = registerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const d = parsed.data;
  if (d.role === "PROFESSIONAL" && !d.specialty) return fail("Informe sua especialidade");
  if (await db.user.findUnique({ where: { email: d.email } })) return fail("Não foi possível concluir o cadastro com esses dados", 409);

  const passwordHash = await bcrypt.hash(d.password, 12);
  const user = await db.user.create({
    data: {
      email: d.email, name: d.name, role: d.role, passwordHash,
      ...(d.role === "RESPONSIBLE"
        ? { responsible: { create: { consentAt: new Date(), consentVersion: "2026-12" } } }
        : { professional: { create: { specialty: d.specialty! } } }),
    },
  });
  const free = await db.subscriptionPlan.findUnique({ where: { code: "FREE" } });
  if (free && d.role === "RESPONSIBLE") await db.userSubscription.create({ data: { userId: user.id, planId: free.id } });
  await createSession(user.id);
  await audit("auth.register", user.id, { role: d.role }, ip(req));
  return NextResponse.json({ ok: true, redirect: "/painel" }, { status: 201 });
}
