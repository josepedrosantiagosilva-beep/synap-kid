import { db } from "@/lib/db";
import { route } from "@/lib/api";
export const GET = route(["RESPONSIBLE", "PROFESSIONAL", "ADMIN"], async (_r, u) => ({ items: (await db.notification.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 50 })).map((n) => ({ ...n, status: n.readAt ? "lida" : "nova" })) }));
