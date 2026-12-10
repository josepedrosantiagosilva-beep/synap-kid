import { db } from "@/lib/db";
import { route, ownChild } from "@/lib/api";
export const DELETE = route(["RESPONSIBLE"], async (_r, u, p) => { await ownChild(u, p.id); await db.childCustomCard.deleteMany({ where: { id: p.rid, childId: p.id } }); });
