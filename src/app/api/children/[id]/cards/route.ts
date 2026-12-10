import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, ownChild, planOf, Http } from "@/lib/api";

export const GET = route(["RESPONSIBLE"], async (_r, u, p) => {
  await ownChild(u, p.id);
  const [sys, custom] = await Promise.all([
    db.communicationCard.findMany({ include: { category: true }, orderBy: { label: "asc" } }),
    db.childCustomCard.findMany({ where: { childId: p.id }, orderBy: { label: "asc" } }),
  ]);
  return { items: [...sys.map((c) => ({ id: c.id, label: c.label, imageUrl: c.imageUrl, category: c.category.name, custom: false })), ...custom.map((c) => ({ id: c.id, label: c.label, imageUrl: c.imageUrl, category: "Personalizado", custom: true }))] };
});
export const POST = route(["RESPONSIBLE"], async (req, u, p) => {
  await ownChild(u, p.id);
  const plan = await planOf(u.id);
  if (!plan.customCards) throw new Http(403, "Cartões personalizados fazem parte do plano Premium.");
  const d = await body(req, z.object({ label: z.string().trim().min(1).max(60), imageUrl: z.string().url().startsWith("https://", "Use um link https").optional() }));
  await db.childCustomCard.create({ data: { ...d, childId: p.id } });
});
