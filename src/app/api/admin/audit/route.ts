import { db } from "@/lib/db";
import { route } from "@/lib/api";
export const GET = route(["ADMIN"], async () => ({ items: await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 }) }));
