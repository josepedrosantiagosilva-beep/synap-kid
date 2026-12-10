import { z } from "zod";
export const registerSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(120),
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  password: z.string().min(10, "A senha deve ter ao menos 10 caracteres").max(128),
  role: z.enum(["RESPONSIBLE", "PROFESSIONAL"]),
  consent: z.literal(true, { errorMap: () => ({ message: "É necessário aceitar os termos e a política de privacidade" }) }),
  specialty: z.string().trim().max(120).optional(),
});
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});
