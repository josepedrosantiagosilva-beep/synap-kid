import { z } from "zod";
import { Http } from "./api";

const status = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const SCHEMAS = {
  contents: z.object({ title: z.string().trim().min(3).max(200), categoryName: z.string().trim().min(2).max(80), body: z.string().trim().min(20), author: z.string().max(120).optional(), references: z.string().max(2000).optional(), imageUrl: z.string().url().startsWith("https://").optional(), status: status.default("DRAFT") }),
  activities: z.object({ title: z.string().trim().min(3).max(160), description: z.string().trim().min(5), category: z.string().trim().min(2).max(80), guardianInstructions: z.string().trim().min(5), ageRange: z.string().max(40).optional(), imageUrl: z.string().url().startsWith("https://").optional(), status: status.default("DRAFT") }),
  categories: z.object({ name: z.string().trim().min(2).max(80) }),
};
export const resOf = (r: string) => { if (!(r in SCHEMAS)) throw new Http(404, "Recurso inválido"); return r as keyof typeof SCHEMAS; };
