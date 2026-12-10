import { db } from "./db";
export const audit = (action: string, actorId?: string, meta?: object, ip?: string) =>
  db.auditLog.create({ data: { action, actorId, meta, ip } }).catch(() => undefined);
