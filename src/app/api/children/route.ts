import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, planOf, Http } from "@/lib/api";
import { canAddChild } from "@/lib/plans";
import { audit } from "@/lib/audit";

export const childSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome").max(120),
  birthDate: z.coerce.date({ errorMap: () => ({ message: "Data de nascimento inválida" }) }).refine((d) => d <= new Date(), "Data no futuro"),
  notes: z.string().trim().max(2000).optional(),
  photoUrl: z.string().url().startsWith("https://", "A foto deve ser um link https").optional(),
  commPrefs: z.string().max(500).optional(),
  routinePrefs: z.string().max(500).optional(),
});

export const GET = route(["RESPONSIBLE"], async (_r, u) => ({
  items: await db.child.findMany({
    where: { deletedAt: null, responsibles: { some: { responsible: { userId: u.id } } } },
    select: { id: true, name: true, birthDate: true, notes: true }, orderBy: { createdAt: "asc" },
  }),
}));

export const POST = route(["RESPONSIBLE"], async (req, u) => {
  const d = await body(req, childSchema.extend({ legalConsent: z.literal(true, { errorMap: () => ({ message: "Confirme que você é o responsável legal pela criança" }) }) }));
  const profile = await db.responsibleProfile.findUnique({ where: { userId: u.id } });
  if (!profile) throw new Http(403, "Perfil de responsável não encontrado");
  const plan = await planOf(u.id);
  const count = await db.childResponsible.count({ where: { responsibleId: profile.id, child: { deletedAt: null } } });
  if (!canAddChild(plan, count)) throw new Http(403, `O plano ${plan.name} permite até ${plan.maxChildren} criança(s).`);
  const { legalConsent, commPrefs, routinePrefs, ...data } = d;
  const child = await db.child.create({
    data: { ...data, commPrefs: commPrefs ? { text: commPrefs } : undefined, routinePrefs: routinePrefs ? { text: routinePrefs } : undefined,
      responsibles: { create: { responsibleId: profile.id, legalConsentAt: new Date() } }, routines: { create: { name: "Rotina diária" } } },
  });
  await audit("child.create", u.id, { childId: child.id });
  return { id: child.id };
});
