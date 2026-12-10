import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { route, body, Http } from "@/lib/api";
import { destroySession } from "@/lib/session";
import { audit } from "@/lib/audit";
/** Solicitação de exclusão: desativa a conta, encerra sessões e marca crianças sem outro responsável como excluídas. */
export const DELETE = route(["RESPONSIBLE", "PROFESSIONAL"], async (req, u) => {
  const d = await body(req, z.object({ password: z.string().min(1) }));
  if (!(await bcrypt.compare(d.password, u.passwordHash))) throw new Http(403, "Senha incorreta");
  const own = await db.child.findMany({ where: { deletedAt: null, responsibles: { some: { responsible: { userId: u.id } } } }, include: { responsibles: true } });
  const sole = own.filter((c) => c.responsibles.length === 1).map((c) => c.id);
  await db.$transaction([
    db.child.updateMany({ where: { id: { in: sole } }, data: { deletedAt: new Date() } }),
    db.childProfessionalPermission.updateMany({ where: { childId: { in: sole } }, data: { status: "REVOKED", revokedAt: new Date() } }),
    db.user.update({ where: { id: u.id }, data: { status: "DELETED" } }),
    db.session.deleteMany({ where: { userId: u.id } }),
  ]);
  await audit("account.delete_request", u.id);
  await destroySession();
});
