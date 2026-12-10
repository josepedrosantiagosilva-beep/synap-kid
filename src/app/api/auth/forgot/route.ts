import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkOrigin, rateLimit, fail, ip } from "@/lib/security";
import { audit } from "@/lib/audit";
/** Sempre responde igual (não revela se o e-mail existe). Envio de e-mail NÃO está integrado: em dev o link vai ao console. */
export async function POST(req: NextRequest) {
  if (!checkOrigin(req)) return fail("Origem inválida", 403);
  if (!rateLimit(`forgot:${ip(req)}`, 5)) return fail("Muitas tentativas.", 429);
  const p = z.object({ email: z.string().email() }).safeParse(await req.json().catch(() => null));
  if (p.success) {
    const user = await db.user.findUnique({ where: { email: p.data.email.toLowerCase() } });
    if (user && user.status === "ACTIVE") {
      const token = randomBytes(32).toString("hex");
      await db.passwordResetToken.create({ data: { userId: user.id, tokenHash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 3600_000) } });
      await audit("auth.reset_requested", user.id, undefined, ip(req));
      // TODO(produção): enviar por e-mail via provedor configurado (SMTP/Resend etc.).
      if (process.env.NODE_ENV !== "production") console.log(`[DEV] link de redefinição: ${process.env.APP_URL}/redefinir-senha?token=${token}`);
    }
  }
  return NextResponse.json({ ok: true });
}
