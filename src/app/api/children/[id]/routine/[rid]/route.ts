import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, ownChild, Http } from "@/lib/api";

async function item(childId: string, rid: string) {
  const it = await db.routineItem.findFirst({ where: { id: rid, routine: { childId } } });
  if (!it) throw new Http(404, "Item não encontrado");
  return it;
}
const patch = z.object({ done: z.boolean().optional(), title: z.string().trim().min(1).max(120).optional(), time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(), move: z.enum(["up", "down"]).optional() });
export const PATCH = route(["RESPONSIBLE"], async (req, u, p) => {
  await ownChild(u, p.id);
  const it = await item(p.id, p.rid);
  const { move, ...d } = await body(req, patch);
  if (move) {
    const other = await db.routineItem.findFirst({ where: { routineId: it.routineId, position: move === "up" ? { lt: it.position } : { gt: it.position } }, orderBy: { position: move === "up" ? "desc" : "asc" } });
    if (other) await db.$transaction([db.routineItem.update({ where: { id: it.id }, data: { position: other.position } }), db.routineItem.update({ where: { id: other.id }, data: { position: it.position } })]);
  }
  if (Object.keys(d).length) await db.routineItem.update({ where: { id: it.id }, data: d });
});
export const DELETE = route(["RESPONSIBLE"], async (_r, u, p) => { await ownChild(u, p.id); await item(p.id, p.rid); await db.routineItem.delete({ where: { id: p.rid } }); });
