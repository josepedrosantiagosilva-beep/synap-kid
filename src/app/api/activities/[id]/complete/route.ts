import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, ownChild, Http } from "@/lib/api";
export const POST = route(["RESPONSIBLE"], async (req, u, p) => {
  const d = await body(req, z.object({ childId: z.string().min(1), notes: z.string().max(2000).optional() }));
  await ownChild(u, d.childId);
  const act = await db.educationalActivity.findFirst({ where: { id: p.id, status: "PUBLISHED" } });
  if (!act) throw new Http(404, "Atividade não encontrada");
  await db.$transaction([
    db.activityCompletion.create({ data: { childId: d.childId, activityId: act.id, notes: d.notes } }),
    db.childActivity.create({ data: { childId: d.childId, title: act.title, notes: d.notes, date: new Date() } }),
  ]);
});
