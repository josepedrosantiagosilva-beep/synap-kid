import { db } from "@/lib/db";
import { route } from "@/lib/api";
export const GET = route(["ADMIN"], async () => {
  const rows = await db.professionalVerification.findMany({ include: { professional: { include: { user: { select: { name: true } } } } }, orderBy: { createdAt: "desc" }, take: 100 });
  return { items: rows.map((v) => ({ id: v.id, name: v.professional.user.name, specialty: v.professional.specialty, registryNumber: v.professional.registryNumber, education: v.professional.education, documentUrl: v.documentUrl, status: v.status, reviewNote: v.reviewNote })) };
});
