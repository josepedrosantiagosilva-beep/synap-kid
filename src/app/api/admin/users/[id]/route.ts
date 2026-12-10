import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, Http } from "@/lib/api";
import { audit } from "@/lib/audit";
export const PATCH = route(["ADMIN"], async (req, u, p) => {
  const d = await body(req, z.object({ status: z.enum(["ACTIVE", "SUSPENDED"]).optional(), planCode: z.string().optional() }));
  if (p.id === u.id) throw new Http(400, "Você não pode alterar a própria conta aqui");
  if (d.status) {
    await db.user.update({ where: { id: p.id }, data: { status: d.status } });
    if (d.status === "SUSPENDED") await db.session.deleteMany({ where: { userId: p.id } });
  }
  if (d.planCode) {
    const plan = await db.subscriptionPlan.findUnique({ where: { code: d.planCode } });
    if (!plan) throw new Http(404, "Plano inexistente");
    await db.$transaction([db.userSubscription.updateMany({ where: { userId: p.id, status: "ACTIVE" }, data: { status: "ENDED", endedAt: new Date() } }), db.userSubscription.create({ data: { userId: p.id, planId: plan.id } })]);
  }
  await audit("admin.user_update", u.id, { target: p.id, ...d });
});
