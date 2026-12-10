import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, Http } from "@/lib/api";
import { audit } from "@/lib/audit";
export const PATCH = route(["PROFESSIONAL"], async (req, u, p) => {
  const d = await body(req, z.object({ action: z.enum(["accept", "reject"]) }));
  const perm = await db.childProfessionalPermission.findFirst({ where: { id: p.id, status: "PENDING", professional: { userId: u.id } } });
  if (!perm) throw new Http(404, "Convite não encontrado");
  await db.childProfessionalPermission.update({ where: { id: perm.id }, data: { status: d.action === "accept" ? "ACTIVE" : "REJECTED", respondedAt: new Date() } });
  await audit(`permission.${d.action}`, u.id, { permissionId: perm.id, childId: perm.childId });
});
