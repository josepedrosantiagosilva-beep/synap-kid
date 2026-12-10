import { NextRequest, NextResponse } from "next/server";
import { destroySession } from "@/lib/session";
import { checkOrigin, fail } from "@/lib/security";
export async function POST(req: NextRequest) {
  if (!checkOrigin(req)) return fail("Origem inválida", 403);
  await destroySession();
  return NextResponse.json({ ok: true });
}
