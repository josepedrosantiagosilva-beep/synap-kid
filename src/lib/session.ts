import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { db } from "./db";

export const COOKIE = "sk_session";
const TTL_MS = 1000 * 60 * 60 * 24 * 14;
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + TTL_MS);
  await db.session.create({ data: { tokenHash: hash(token), userId, expiresAt } });
  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentUser() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  const s = await db.session.findUnique({ where: { tokenHash: hash(token) }, include: { user: true } });
  if (!s || s.expiresAt < new Date() || s.user.status !== "ACTIVE") return null;
  return s.user;
}

export async function destroySession() {
  const token = cookies().get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hash(token) } });
  cookies().delete(COOKIE);
}

/** Autorização sempre no servidor. */
export async function requireRole(...roles: ("RESPONSIBLE" | "PROFESSIONAL" | "ADMIN")[]) {
  const u = await getCurrentUser();
  if (!u || !roles.includes(u.role)) return null;
  return u;
}
