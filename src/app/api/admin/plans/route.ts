import { db } from "@/lib/db";
import { route } from "@/lib/api";
export const GET = route(["ADMIN"], async () => ({ items: await db.subscriptionPlan.findMany({ orderBy: { maxChildren: "asc" } }) }));
