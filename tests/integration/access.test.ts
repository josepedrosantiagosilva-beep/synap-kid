// Testes de integração do isolamento de dados. Rode com um banco DE TESTE já migrado:
//   DATABASE_URL="postgresql://.../synapkid_test" npm run test:int
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "@/lib/db";
import { ownChild, proAccess } from "@/lib/api";

const run = !!process.env.RUN_INTEGRATION;
describe.skipIf(!run)("isolamento e permissões", () => {
  const tag = `t${Date.now()}`;
  let famA: any, famB: any, proU: any, childA: any, profile: any, perm: any;
  const mkUser = (n: string, role: any) => db.user.create({ data: { email: `${tag}-${n}@x.test`, name: n, role, passwordHash: "x" } });
  beforeAll(async () => {
    famA = await mkUser("a", "RESPONSIBLE"); famB = await mkUser("b", "RESPONSIBLE"); proU = await mkUser("p", "PROFESSIONAL");
    const rA = await db.responsibleProfile.create({ data: { userId: famA.id, consentAt: new Date(), consentVersion: "t" } });
    await db.responsibleProfile.create({ data: { userId: famB.id, consentAt: new Date(), consentVersion: "t" } });
    profile = await db.professionalProfile.create({ data: { userId: proU.id, specialty: "Teste" } });
    childA = await db.child.create({ data: { name: "Criança Teste", birthDate: new Date("2020-01-01"), responsibles: { create: { responsibleId: rA.id, legalConsentAt: new Date() } } } });
    perm = await db.childProfessionalPermission.create({ data: { childId: childA.id, professionalId: profile.id, status: "ACTIVE", canViewAchievements: true } });
  });
  afterAll(async () => {
    await db.child.deleteMany({ where: { id: childA?.id } });
    await db.user.deleteMany({ where: { email: { startsWith: tag } } });
  });
  it("responsável dono acessa a criança", async () => { expect((await ownChild(famA, childA.id)).id).toBe(childA.id); });
  it("outra família NÃO acessa", async () => { await expect(ownChild(famB, childA.id)).rejects.toMatchObject({ status: 404 }); });
  it("profissional com permissão ativa acessa o bloco liberado", async () => { await expect(proAccess(proU.id, childA.id, "canViewAchievements")).resolves.toBeTruthy(); });
  it("profissional NÃO acessa bloco não liberado", async () => { await expect(proAccess(proU.id, childA.id, "canViewObservations")).rejects.toMatchObject({ status: 403 }); });
  it("convite pendente não dá acesso", async () => {
    await db.childProfessionalPermission.update({ where: { id: perm.id }, data: { status: "PENDING" } });
    await expect(proAccess(proU.id, childA.id)).rejects.toMatchObject({ status: 403 });
  });
  it("acesso revogado é bloqueado", async () => {
    await db.childProfessionalPermission.update({ where: { id: perm.id }, data: { status: "REVOKED" } });
    await expect(proAccess(proU.id, childA.id, "canViewAchievements")).rejects.toMatchObject({ status: 403 });
  });
  it("criança excluída some para o responsável", async () => {
    await db.child.update({ where: { id: childA.id }, data: { deletedAt: new Date() } });
    await expect(ownChild(famA, childA.id)).rejects.toMatchObject({ status: 404 });
  });
});
