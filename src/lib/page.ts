import { redirect } from "next/navigation";
import { getCurrentUser } from "./session";
const HOME = { RESPONSIBLE: "/painel", PROFESSIONAL: "/profissional", ADMIN: "/admin" } as const;
export async function pageUser(...roles: (keyof typeof HOME)[]) {
  const u = await getCurrentUser();
  if (!u) redirect("/login");
  if (!roles.includes(u.role)) redirect(HOME[u.role]);
  return u;
}
export const iso = (d: Date) => d.toISOString().slice(0, 10);
