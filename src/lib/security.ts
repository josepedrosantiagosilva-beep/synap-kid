import { NextRequest, NextResponse } from "next/server";

/** CSRF: exige Origin igual ao APP_URL em requisições que alteram estado. */
export function checkOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  const allowed = process.env.APP_URL ?? "http://localhost:3000";
  return !!origin && origin === allowed;
}

const hits = new Map<string, { n: number; reset: number }>();
/** Rate limit em memória (trocar por Redis em produção com várias instâncias). */
export function rateLimit(key: string, max = 10, windowMs = 60_000) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
  h.n++;
  return h.n <= max;
}

export const fail = (msg: string, status = 400) => NextResponse.json({ error: msg }, { status });
export const ip = (req: NextRequest) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
