import { z } from "zod";
import { db } from "@/lib/db";
import { route, body, notify, Http } from "@/lib/api";
import { rateLimit } from "@/lib/security";
export const POST = route(["RESPONSIBLE"], async (req, u, p) => {
  if (!rateLimit(`contact:${u.id}`, 5, 3600_000)) throw new Http(429, "Limite de solicitações atingido. Tente mais tarde.");
  const d = await body(req, z.object({ message: z.string().trim().max(1000).optional() }));
  const pro = await db.professionalProfile.findFirst({ where: { id: p.id, user: { status: "ACTIVE" } } });
  if (!pro) throw new Http(404, "Profissional não encontrado");
  await notify(pro.userId, "Solicitação de contato", `${u.name} (${u.email}) quer entrar em contato.${d.message ? " Mensagem: " + d.message : ""}`);
});
