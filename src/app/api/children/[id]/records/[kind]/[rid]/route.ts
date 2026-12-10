import { db } from "@/lib/db";
import { route, ownChild } from "@/lib/api";
import { audit } from "@/lib/audit";
import { kindOf } from "@/lib/record-kinds";

export const DELETE = route(["RESPONSIBLE"], async (_r, u, p) => {
  await ownChild(u, p.id);
  await (db as any)[kindOf(p.kind).model].deleteMany({ where: { id: p.rid, childId: p.id } });
  await audit(`record.${p.kind}.delete`, u.id, { childId: p.id });
});
