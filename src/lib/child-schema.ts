import { z } from "zod";

export const childSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome").max(120),
  birthDate: z.coerce.date({ errorMap: () => ({ message: "Data de nascimento inválida" }) }).refine((d) => d <= new Date(), "Data no futuro"),
  notes: z.string().trim().max(2000).optional(),
  photoUrl: z.string().url().startsWith("https://", "A foto deve ser um link https").optional(),
  commPrefs: z.string().max(500).optional(),
  routinePrefs: z.string().max(500).optional(),
});
