import { db } from "@/lib/db";
import { route } from "@/lib/api";
export const PATCH = route(["RESPONSIBLE", "PROFESSIONAL", "ADMIN"], async (_r, u, p) => { await db.notification.updateMany({ where: { id: p.id, userId: u.id }, data: { readAt: new Date() } }); });
