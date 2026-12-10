import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, notify, Http } from "@/lib/api";
import { audit } from "@/lib/audit";
export const PATCH = route(["ADMIN"], async (req, u, p) => {
  const d = await body(req, z.object({ action: z.enum(["approve", "reject"]), note: z.string().max(500).optional() }));
  const v = await db.professionalVerification.findFirst({ where: { id: p.id, status: "PENDING" }, include: { professional: true } });
  if (!v) throw new Http(404, "Solicitação pendente não encontrada");
  const status = d.action === "approve" ? "APPROVED" : "REJECTED";
  await db.$transaction([
    db.professionalVerification.update({ where: { id: v.id }, data: { status, reviewedById: u.id, reviewedAt: new Date(), reviewNote: d.note } }),
    db.professionalProfile.update({ where: { id: v.professionalId }, data: { verification: status } }),
  ]);
  await notify(v.professional.userId, "Verificação profissional", status === "APPROVED" ? "Seu perfil foi verificado." : `Sua solicitação foi rejeitada.${d.note ? " Motivo: " + d.note : ""}`);
  await audit(`verification.${d.action}`, u.id, { verificationId: v.id });
});
