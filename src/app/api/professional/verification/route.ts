import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, Http } from "@/lib/api";
import { audit } from "@/lib/audit";
export const POST = route(["PROFESSIONAL"], async (req, u) => {
  const d = await body(req, z.object({ documentUrl: z.string().url().startsWith("https://", "Use um link https").optional() }));
  const prof = await db.professionalProfile.findUnique({ where: { userId: u.id } });
  if (!prof) throw new Http(404, "Perfil não encontrado");
  if (!prof.registryNumber || !prof.education) throw new Http(400, "Preencha formação e registro profissional antes de solicitar a verificação");
  if (prof.verification === "PENDING" || prof.verification === "APPROVED") throw new Http(409, "Verificação já solicitada ou aprovada");
  await db.$transaction([
    db.professionalVerification.create({ data: { professionalId: prof.id, documentUrl: d.documentUrl } }),
    db.professionalProfile.update({ where: { id: prof.id }, data: { verification: "PENDING" } }),
  ]);
  await audit("verification.request", u.id);
});
