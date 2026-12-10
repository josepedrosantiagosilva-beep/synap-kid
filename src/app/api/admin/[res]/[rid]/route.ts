import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, Http } from "@/lib/api";
import { audit } from "@/lib/audit";
import { resOf } from "@/lib/admin-resources";

const st = z.object({ status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]) });
export const PATCH = route(["ADMIN"], async (req, u, p) => {
  const r = resOf(p.res);
  const d = await body(req, st);
  if (r === "contents") await db.educationalContent.update({ where: { id: p.rid }, data: { status: d.status, publishedAt: d.status === "PUBLISHED" ? new Date() : undefined } });
  else if (r === "activities") await db.educationalActivity.update({ where: { id: p.rid }, data: { status: d.status } });
  else throw new Http(400, "Operação inválida");
  await audit(`admin.${r}.status`, u.id, { id: p.rid, status: d.status });
});
export const DELETE = route(["ADMIN"], async (_r, u, p) => {
  const r = resOf(p.res);
  if (r === "contents") await db.educationalContent.delete({ where: { id: p.rid } });
  else if (r === "activities") { if (await db.activityCompletion.count({ where: { activityId: p.rid } })) throw new Http(409, "Atividade já utilizada; arquive em vez de excluir"); await db.educationalActivity.delete({ where: { id: p.rid } }); }
  else { if (await db.educationalContent.count({ where: { categoryId: p.rid } })) throw new Http(409, "Categoria em uso"); await db.contentCategory.delete({ where: { id: p.rid } }); }
  await audit(`admin.${r}.delete`, u.id, { id: p.rid });
});
