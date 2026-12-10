import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, Http } from "@/lib/api";
import { audit } from "@/lib/audit";
export const PATCH = route(["ADMIN"], async (req, u, p) => {
  const d = await body(req, z.object({ maxChildrenDelta: z.number().int().min(-1).max(1).optional(), toggle: z.enum(["customCards", "extendedHistory"]).optional() }));
  const plan = await db.subscriptionPlan.findUnique({ where: { id: p.id } });
  if (!plan) throw new Http(404, "Plano não encontrado");
  await db.subscriptionPlan.update({ where: { id: plan.id }, data: { ...(d.maxChildrenDelta && { maxChildren: Math.max(1, plan.maxChildren + d.maxChildrenDelta) }), ...(d.toggle && { [d.toggle]: !plan[d.toggle] }) } });
  await audit("admin.plan_update", u.id, { planId: plan.id, ...d });
});
