import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();
async function main() {
  await db.subscriptionPlan.upsert({ where: { code: "FREE" }, update: {}, create: { code: "FREE", name: "Gratuito", maxChildren: 1 } });
  await db.subscriptionPlan.upsert({ where: { code: "PREMIUM" }, update: {}, create: { code: "PREMIUM", name: "Premium", maxChildren: 10, customCards: true, extendedHistory: true } });
  const c = await db.communicationCategory.upsert({ where: { name: "Básico" }, update: {}, create: { name: "Básico" } });
  if (!(await db.communicationCard.count())) await db.communicationCard.createMany({ data: ["Comer", "Beber água", "Dormir", "Brincar", "Banheiro", "Dor", "Sim", "Não", "Ajuda", "Descansar", "Feliz", "Triste", "Água", "Comida"].map((label) => ({ label, categoryId: c.id })) });
  for (const name of ["Entendendo o autismo", "Desenvolvimento infantil", "Comunicação", "Rotina", "Inclusão escolar", "Direitos e acessibilidade", "Orientações para famílias", "Apoio aos responsáveis"]) await db.contentCategory.upsert({ where: { name }, update: {}, create: { name } });
  // Administrador inicial (somente se informado no ambiente; nunca há senha padrão).
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) await db.user.upsert({ where: { email: ADMIN_EMAIL.toLowerCase() }, update: {}, create: { email: ADMIN_EMAIL.toLowerCase(), name: "Administrador", role: "ADMIN", passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) } });
  // Atividades de DEMONSTRAÇÃO, apenas fora de produção (conteúdos educativos reais devem ser revisados por profissionais).
  if (process.env.NODE_ENV !== "production" && !(await db.educationalActivity.count()))
    await db.educationalActivity.createMany({ data: [
      ["Reconhecimento de cores", "Separar objetos por cor.", "Encontre 3 objetos de cada cor e agrupe-os juntos.", "Reconhecimento de cores"],
      ["Associação de imagens", "Ligar pares de figuras iguais.", "Mostre cartas em pares e peça para encontrar os iguais.", "Associação de imagens"],
      ["Coordenação motora fina", "Encaixar peças grandes.", "Ofereça peças grandes e acompanhe sem apressar.", "Coordenação motora"],
    ].map(([title, description, guardianInstructions, category]) => ({ title, description, guardianInstructions, category, status: "PUBLISHED" as const })) });
}
main().finally(() => db.$disconnect());
