import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rateLimit, ip } from "@/lib/security";

export async function GET(req: NextRequest) {
  if (!rateLimit(`dir:${ip(req)}`, 60)) return NextResponse.json({ error: "Muitas requisições" }, { status: 429 });
  const q = new URL(req.url).searchParams;
  const like = (f: string) => (q.get(f) ? { contains: q.get(f)!.slice(0, 80), mode: "insensitive" as const } : undefined);
  const rows = await db.professionalProfile.findMany({
    where: { user: { status: "ACTIVE" }, specialty: like("specialty"), city: like("city"), state: like("state"), modality: like("modality"), ...(q.get("verified") === "1" && { verification: "APPROVED" }) },
    include: { user: { select: { name: true } } }, orderBy: { user: { createdAt: "desc" } }, take: 60,
  });
  // e-mail da conta nunca é exposto; apenas o contato que o profissional escolheu divulgar.
  rows.sort((a, b) => Number(b.verification === "APPROVED") - Number(a.verification === "APPROVED"));
  return NextResponse.json({ items: rows.map((r) => ({ id: r.id, name: r.user.name, specialty: r.specialty, bio: r.bio, education: r.education, registryNumber: r.registryNumber, photoUrl: r.photoUrl, city: r.city, state: r.state, modality: r.modality, contactInfo: r.contactInfo, verified: r.verification === "APPROVED" })) });
}
