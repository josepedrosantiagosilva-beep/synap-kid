import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { route, ownChild } from "@/lib/api";
import { audit } from "@/lib/audit";

/** Exportação completa, nunca limitada por plano (dados da criança não ficam reféns de assinatura). */
export const GET = route(["RESPONSIBLE"], async (_r, u, p) => {
  const child = await ownChild(u, p.id);
  const [achievements, observations, activities, routines, customCards, completions, permissions] = await Promise.all([
    db.childAchievement.findMany({ where: { childId: p.id } }), db.childObservation.findMany({ where: { childId: p.id } }),
    db.childActivity.findMany({ where: { childId: p.id } }), db.routine.findMany({ where: { childId: p.id }, include: { items: true } }),
    db.childCustomCard.findMany({ where: { childId: p.id } }), db.activityCompletion.findMany({ where: { childId: p.id } }),
    db.childProfessionalPermission.findMany({ where: { childId: p.id } }),
  ]);
  await audit("child.export", u.id, { childId: p.id });
  return new NextResponse(JSON.stringify({ exportedAt: new Date(), child, achievements, observations, activities, routines, customCards, completions, permissions }, null, 2), {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="synapkid-${p.id}.json"` },
  });
});
