import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, ownChild } from "@/lib/api";

export async function routineOf(childId: string) {
  return (await db.routine.findFirst({ where: { childId } })) ?? db.routine.create({ data: { childId, name: "Rotina diária" } });
}
export const GET = route(["RESPONSIBLE"], async (_r, u, p) => {
  await ownChild(u, p.id);
  const r = await routineOf(p.id);
  return { items: await db.routineItem.findMany({ where: { routineId: r.id }, orderBy: { position: "asc" } }) };
});
export const POST = route(["RESPONSIBLE"], async (req, u, p) => {
  await ownChild(u, p.id);
  const d = await body(req, z.object({ title: z.string().trim().min(1).max(120), time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário inválido").optional(), imageUrl: z.string().url().startsWith("https://").optional() }));
  const r = await routineOf(p.id);
  const last = await db.routineItem.aggregate({ where: { routineId: r.id }, _max: { position: true } });
  await db.routineItem.create({ data: { ...d, routineId: r.id, position: (last._max.position ?? -1) + 1 } });
});
