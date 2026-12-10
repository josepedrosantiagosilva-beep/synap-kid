import { db } from "@/lib/db";
import { route, ownChild } from "@/lib/api";
export const POST = route(["RESPONSIBLE"], async (_r, u, p) => { await ownChild(u, p.id); await db.routineItem.updateMany({ where: { routine: { childId: p.id } }, data: { done: false } }); });
