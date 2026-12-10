import { db } from "@/lib/db";
import { route } from "@/lib/api";
export const GET = route(["RESPONSIBLE"], async (req) => {
  const cat = new URL(req.url).searchParams.get("category");
  return { items: await db.educationalActivity.findMany({ where: { status: "PUBLISHED", ...(cat && { category: cat }) }, orderBy: [{ category: "asc" }, { title: "asc" }] }) };
});
