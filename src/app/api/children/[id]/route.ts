import { db } from "@/lib/db";
import { route, body, ownChild } from "@/lib/api";
import { audit } from "@/lib/audit";
import { childSchema } from "@/lib/child-schema";

export const GET = route(["RESPONSIBLE"], async (_r, u, p) => ownChild(u, p.id));
export const PATCH = route(["RESPONSIBLE"], async (req, u, p) => {
  await ownChild(u, p.id);
  const { commPrefs, routinePrefs, ...d } = await body(req, childSchema.partial());
  await db.child.update({ where: { id: p.id }, data: { ...d, ...(commPrefs !== undefined && { commPrefs: { text: commPrefs } }), ...(routinePrefs !== undefined && { routinePrefs: { text: routinePrefs } }) } });
  await audit("child.update", u.id, { childId: p.id });
});
/** Exclusão lógica; remoção definitiva deve ser feita por rotina de retenção (ver README). */
export const DELETE = route(["RESPONSIBLE"], async (_r, u, p) => {
  await ownChild(u, p.id);
  await db.$transaction([
    db.child.update({ where: { id: p.id }, data: { deletedAt: new Date() } }),
    db.childProfessionalPermission.updateMany({ where: { childId: p.id, status: { in: ["ACTIVE", "PENDING"] } }, data: { status: "REVOKED", revokedAt: new Date() } }),
  ]);
  await audit("child.delete", u.id, { childId: p.id });
});
