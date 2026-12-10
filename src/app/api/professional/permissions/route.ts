import { db } from "@/lib/db";
import { route } from "@/lib/api";
export const GET = route(["PROFESSIONAL"], async (_r, u) => {
  const rows = await db.childProfessionalPermission.findMany({ where: { professional: { userId: u.id }, status: { in: ["PENDING", "ACTIVE"] }, child: { deletedAt: null } }, include: { child: { select: { name: true } } }, orderBy: { createdAt: "desc" } });
  return { items: rows.map((r) => ({ id: r.id, childId: r.childId, child: r.child.name.split(" ")[0], status: r.status, canViewAchievements: r.canViewAchievements, canViewObservations: r.canViewObservations, canViewActivities: r.canViewActivities, canViewRoutine: r.canViewRoutine })) };
});
