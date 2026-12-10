import { NextRequest, NextResponse } from "next/server";
// Barreira otimista (só presença do cookie). A autorização real é feita no servidor (requireRole).
export function middleware(req: NextRequest) {
  if (!req.cookies.get("sk_session")) return NextResponse.redirect(new URL("/login", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/painel/:path*", "/admin/:path*", "/profissional/:path*", "/crianca/:path*"] };
