import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, ownChild, Http } from "@/lib/api";
import { audit } from "@/lib/audit";

export const PATCH = route(["RESPONSIBLE"], async (req, u, p) => {
  await ownChild(u, p.id);
  const perm = await db.childProfessionalPermission.findFirst({ where: { id: p.pid, childId: p.id } });
  if (!perm) throw new Http(404, "Autorização não encontrada");
  const d = await body(req, z.object({ action: z.literal("revoke") }));
  if (d.action === "revoke" && perm.status !== "REVOKED") {
    await db.childProfessionalPermission.update({ where: { id: perm.id }, data: { status: "REVOKED", revokedAt: new Date() } });
    await audit("permission.revoke", u.id, { childId: p.id, permissionId: perm.id });
  }
});
