import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, proAccess } from "@/lib/api";
import { audit } from "@/lib/audit";
export const GET = route(["PROFESSIONAL"], async (_r, u, p) => {
  await proAccess(u.id, p.id, "canViewObservations");
  const items = await db.childObservation.findMany({ where: { childId: p.id }, orderBy: { date: "desc" }, take: 200 });
  return { items: items.map((i) => ({ ...i, author: i.authorId === u.id ? "Você" : "Responsável/Profissional" })) };
});
/** Escrever observação exige autorização ativa com acesso a observações. */
export const POST = route(["PROFESSIONAL"], async (req, u, p) => {
  await proAccess(u.id, p.id, "canViewObservations");
  const d = await body(req, z.object({ content: z.string().trim().min(2).max(4000), date: z.coerce.date() }));
  await db.childObservation.create({ data: { ...d, childId: p.id, authorId: u.id } });
  await audit("record.observations.create_pro", u.id, { childId: p.id });
});
