import { z } from "zod";
import { db } from "@/lib/db";
import { route, body } from "@/lib/api";
const s = z.object({ specialty: z.string().trim().min(2).max(120), bio: z.string().max(2000).optional(), education: z.string().max(300).optional(), registryNumber: z.string().max(60).optional(), photoUrl: z.string().url().startsWith("https://", "Use um link https").optional(), city: z.string().max(80).optional(), state: z.string().max(2).optional(), modality: z.enum(["Presencial", "Online", "Presencial e online"]).optional(), contactInfo: z.string().max(200).optional() });
export const GET = route(["PROFESSIONAL"], async (_r, u) => db.professionalProfile.findUnique({ where: { userId: u.id } }));
export const PATCH = route(["PROFESSIONAL"], async (req, u) => { await db.professionalProfile.update({ where: { userId: u.id }, data: await body(req, s.partial()) }); });
