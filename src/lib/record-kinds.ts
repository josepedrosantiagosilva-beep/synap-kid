import { z } from "zod";
import { Http } from "./api";

const img = z.string().url().startsWith("https://", "Use um link https").optional();
export const KINDS: Record<string, { model: string; schema: z.ZodTypeAny }> = {
  achievements: { model: "childAchievement", schema: z.object({ title: z.string().trim().min(2).max(160), description: z.string().max(2000).optional(), date: z.coerce.date(), imageUrl: img }) },
  observations: { model: "childObservation", schema: z.object({ content: z.string().trim().min(2).max(4000), date: z.coerce.date() }) },
  activities: { model: "childActivity", schema: z.object({ title: z.string().trim().min(2).max(160), notes: z.string().max(2000).optional(), date: z.coerce.date() }) },
};
export const kindOf = (k: string) => { const x = KINDS[k]; if (!x) throw new Http(404, "Tipo inválido"); return x; };
