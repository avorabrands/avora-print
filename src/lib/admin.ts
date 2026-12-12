import "server-only";
import { db } from "./db";
import { activityLog } from "./db/schema";
import { requireStaff, type Permission, type SessionUser } from "./auth";

export async function logActivity(u: SessionUser, action: string, entity: string, entityId?: string | number) {
  await db.insert(activityLog).values({ actorId: u.id, actorName: u.name, action, entity, entityId: entityId === undefined ? null : String(entityId) });
}

/** For server actions: returns the staff user or throws (never trusts the UI to hide buttons). */
export async function staff(perm: Permission) {
  return requireStaff(perm);
}

export const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const n = (fd: FormData, k: string) => { const v = s(fd, k); return v === "" ? null : Number(v); };
export const b = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
