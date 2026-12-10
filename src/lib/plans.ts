export type Plan = { code: string; name: string; maxChildren: number; customCards: boolean; extendedHistory: boolean };
export const FREE_PLAN: Plan = { code: "FREE", name: "Gratuito", maxChildren: 1, customCards: false, extendedHistory: false };
export const canAddChild = (p: Plan, current: number) => current < p.maxChildren;
/** Plano gratuito vê os últimos 90 dias na tela; exportação e dados nunca são bloqueados. */
export const historyCutoff = (p: Plan, now = new Date()) => (p.extendedHistory ? null : new Date(now.getTime() - 90 * 864e5));
