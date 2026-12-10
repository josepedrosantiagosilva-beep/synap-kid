import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkOrigin, rateLimit, fail, ip } from "@/lib/security";
import { audit } from "@/lib/audit";
export async function POST(req: NextRequest) {
  if (!checkOrigin(req)) return fail("Origem inválida", 403);
  if (!rateLimit(`reset:${ip(req)}`, 10)) return fail("Muitas tentativas.", 429);
  const p = z.object({ token: z.string().min(10), password: z.string().min(10, "A senha deve ter ao menos 10 caracteres").max(128) }).safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(p.error.issues[0].message);
  const t = await db.passwordResetToken.findUnique({ where: { tokenHash: createHash("sha256").update(p.data.token).digest("hex") } });
  if (!t || t.usedAt || t.expiresAt < new Date()) return fail("Link inválido ou expirado");
  await db.$transaction([
    db.user.update({ where: { id: t.userId }, data: { passwordHash: await bcrypt.hash(p.data.password, 12) } }),
    db.passwordResetToken.update({ where: { id: t.id }, data: { usedAt: new Date() } }),
    db.session.deleteMany({ where: { userId: t.userId } }),
  ]);
  await audit("auth.reset_done", t.userId, undefined, ip(req));
  return NextResponse.json({ ok: true });
}
