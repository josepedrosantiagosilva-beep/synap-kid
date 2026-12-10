import { NextRequest, NextResponse } from "next/server";
import type { ZodSchema } from "zod";
import { requireRole } from "./session";
import { checkOrigin } from "./security";
import { db } from "./db";
import { FREE_PLAN, type Plan } from "./plans";

export class Http extends Error { constructor(public status: number, msg: string) { super(msg); } }
type Role = "RESPONSIBLE" | "PROFESSIONAL" | "ADMIN";
export type User = NonNullable<Awaited<ReturnType<typeof requireRole>>>;

export const route = (roles: Role[], fn: (req: NextRequest, u: User, p: any) => Promise<any>) =>
  async (req: NextRequest, c: { params: any }) => {
    if (req.method !== "GET" && !checkOrigin(req)) return NextResponse.json({ error: "Origem inválida" }, { status: 403 });
    const u = await requireRole(...roles);
    if (!u) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    try {
      const r = await fn(req, u, c.params);
      return r instanceof NextResponse ? r : NextResponse.json(r ?? { ok: true });
    } catch (e) {
      if (e instanceof Http) return NextResponse.json({ error: e.message }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
  };

export async function body<T>(req: NextRequest, s: ZodSchema<T>): Promise<T> {
  const r = s.safeParse(await req.json().catch(() => null));
  if (!r.success) throw new Http(400, r.error.issues[0].message);
  return r.data;
}

/** Isolamento por família: só o responsável vinculado acessa a criança. */
export async function ownChild(u: User, id: string) {
  const c = await db.child.findFirst({ where: { id, deletedAt: null, responsibles: { some: { responsible: { userId: u.id } } } } });
  if (!c) throw new Http(404, "Criança não encontrada");
  return c;
}

type Flag = "canViewAchievements" | "canViewObservations" | "canViewActivities" | "canViewRoutine";
/** Profissional só acessa com autorização ATIVA (e, opcionalmente, a permissão específica). */
export async function proAccess(userId: string, childId: string, flag?: Flag) {
  const p = await db.childProfessionalPermission.findFirst({
    where: { childId, status: "ACTIVE", child: { deletedAt: null }, professional: { userId }, ...(flag ? { [flag]: true } : {}) },
  });
  if (!p) throw new Http(403, "Sem autorização para acessar esta informação");
  return p;
}

export async function planOf(userId: string): Promise<Plan> {
  const s = await db.userSubscription.findFirst({ where: { userId, status: "ACTIVE" }, include: { plan: true }, orderBy: { startedAt: "desc" } });
  return s?.plan ?? FREE_PLAN;
}
export const notify = (userId: string, title: string, bodyText: string) =>
  db.notification.create({ data: { userId, title, body: bodyText } });
