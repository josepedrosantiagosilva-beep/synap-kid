import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, ownChild, planOf, Http } from "@/lib/api";
import { historyCutoff } from "@/lib/plans";
import { audit } from "@/lib/audit";
import { kindOf } from "@/lib/record-kinds";

export const GET = route(["RESPONSIBLE"], async (_r, u, p) => {
  await ownChild(u, p.id);
  const k = kindOf(p.kind);
  const cut = historyCutoff(await planOf(u.id));
  const items = await (db as any)[k.model].findMany({ where: { childId: p.id, ...(cut && { date: { gte: cut } }) }, orderBy: { date: "desc" }, take: 200 });
  return { items: items.map((i: any) => ({ ...i, author: i.authorId ? (i.authorId === u.id ? "Você" : "Profissional") : undefined })), limited: !!cut };
});
export const POST = route(["RESPONSIBLE"], async (req, u, p) => {
  await ownChild(u, p.id);
  const k = kindOf(p.kind);
  const d = await body(req, k.schema);
  const row = await (db as any)[k.model].create({ data: { ...d, childId: p.id, ...(p.kind === "observations" && { authorId: u.id }) } });
  await audit(`record.${p.kind}.create`, u.id, { childId: p.id, id: row.id });
  return { id: row.id };
});
