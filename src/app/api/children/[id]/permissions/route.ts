import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, ownChild, notify, Http } from "@/lib/api";
import { audit } from "@/lib/audit";

export const GET = route(["RESPONSIBLE"], async (_r, u, p) => {
  await ownChild(u, p.id);
  const rows = await db.childProfessionalPermission.findMany({ where: { childId: p.id }, include: { professional: { include: { user: { select: { name: true } } } } }, orderBy: { createdAt: "desc" } });
  return { items: rows.map((r) => ({ id: r.id, professional: r.professional.user.name, specialty: r.professional.specialty, verified: r.professional.verification === "APPROVED", status: r.status, canViewAchievements: r.canViewAchievements, canViewObservations: r.canViewObservations, canViewActivities: r.canViewActivities, canViewRoutine: r.canViewRoutine, createdAt: r.createdAt })) };
});
export const POST = route(["RESPONSIBLE"], async (req, u, p) => {
  const child = await ownChild(u, p.id);
  const d = await body(req, z.object({ email: z.string().trim().toLowerCase().email(), canViewAchievements: z.boolean().default(false), canViewObservations: z.boolean().default(false), canViewActivities: z.boolean().default(false), canViewRoutine: z.boolean().default(false) }));
  const { email, ...flags } = d;
  const pro = await db.professionalProfile.findFirst({ where: { user: { email, status: "ACTIVE" } } });
  if (!pro) throw new Http(404, "Nenhum profissional cadastrado com esse e-mail");
  if (!Object.values(flags).some(Boolean)) throw new Http(400, "Selecione ao menos uma informação para compartilhar");
  if (await db.childProfessionalPermission.findFirst({ where: { childId: p.id, professionalId: pro.id, status: { in: ["PENDING", "ACTIVE"] } } })) throw new Http(409, "Já existe um convite ou acesso ativo para este profissional");
  const perm = await db.childProfessionalPermission.create({ data: { childId: p.id, professionalId: pro.id, ...flags } });
  await notify(pro.userId, "Novo convite de acompanhamento", `Um responsável convidou você para acompanhar ${child.name.split(" ")[0]}.`);
  await audit("permission.invite", u.id, { childId: p.id, permissionId: perm.id });
});
