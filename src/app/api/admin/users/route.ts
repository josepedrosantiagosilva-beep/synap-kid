import { db } from "@/lib/db";
import { route } from "@/lib/api";
export const GET = route(["ADMIN"], async (req) => {
  const role = new URL(req.url).searchParams.get("role");
  const rows = await db.user.findMany({ where: role ? { role: role as any } : undefined, include: { subscriptions: { where: { status: "ACTIVE" }, include: { plan: true }, take: 1 } }, orderBy: { createdAt: "desc" }, take: 200 });
  // Apenas dados cadastrais da conta; nunca registros privados das crianças.
  return { items: rows.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, status: u.status, plan: u.subscriptions[0]?.plan.name ?? "—" })) };
});
