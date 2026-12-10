import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, Http } from "@/lib/api";
import { audit } from "@/lib/audit";

const status = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const SCHEMAS = {
  contents: z.object({ title: z.string().trim().min(3).max(200), categoryName: z.string().trim().min(2).max(80), body: z.string().trim().min(20), author: z.string().max(120).optional(), references: z.string().max(2000).optional(), imageUrl: z.string().url().startsWith("https://").optional(), status: status.default("DRAFT") }),
  activities: z.object({ title: z.string().trim().min(3).max(160), description: z.string().trim().min(5), category: z.string().trim().min(2).max(80), guardianInstructions: z.string().trim().min(5), ageRange: z.string().max(40).optional(), imageUrl: z.string().url().startsWith("https://").optional(), status: status.default("DRAFT") }),
  categories: z.object({ name: z.string().trim().min(2).max(80) }),
};
export const resOf = (r: string) => { if (!(r in SCHEMAS)) throw new Http(404, "Recurso inválido"); return r as keyof typeof SCHEMAS; };

export const GET = route(["ADMIN"], async (_r, _u, p) => {
  const r = resOf(p.res);
  if (r === "contents") return { items: (await db.educationalContent.findMany({ include: { category: true }, orderBy: { id: "desc" }, take: 200 })).map((c) => ({ ...c, categoryName: c.category.name })) };
  if (r === "activities") return { items: await db.educationalActivity.findMany({ orderBy: { title: "asc" }, take: 200 }) };
  return { items: (await db.contentCategory.findMany({ include: { _count: { select: { contents: true } } } })).map((c) => ({ id: c.id, name: c.name, total: c._count.contents })) };
});
export const POST = route(["ADMIN"], async (req, u, p) => {
  const r = resOf(p.res);
  const d: any = await body(req, SCHEMAS[r] as z.ZodTypeAny);
  if (r === "contents") {
    const { categoryName, ...rest } = d;
    const cat = await db.contentCategory.upsert({ where: { name: categoryName }, update: {}, create: { name: categoryName } });
    await db.educationalContent.create({ data: { ...rest, categoryId: cat.id, publishedAt: rest.status === "PUBLISHED" ? new Date() : null } });
  } else if (r === "activities") await db.educationalActivity.create({ data: d });
  else await db.contentCategory.create({ data: d });
  await audit(`admin.${r}.create`, u.id);
});
