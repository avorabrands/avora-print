import "server-only";
import { inArray, and, eq, isNull, or } from "drizzle-orm";
import { db } from "./db";
import { enquiries, files } from "./db/schema";
import { notifyTeam, sendMail } from "./mail";
import { SITE_URL, ENQUIRY_TYPES } from "./format";
import { randomBytes } from "node:crypto";

export function makeRef(prefix: string) {
  return `${prefix}-${new Date().toISOString().slice(2, 7).replace("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

/** Only attach files that belong to this visitor (user or guest token). */
export async function ownedFileIds(ids: string[], userId: string | null, guestToken: string | null) {
  const clean = ids.filter((x) => /^[0-9a-f-]{36}$/i.test(x)).slice(0, 10);
  if (!clean.length) return [];
  const conds = [userId ? eq(files.userId, userId) : undefined, guestToken ? and(eq(files.guestToken, guestToken), isNull(files.userId)) : undefined].filter(Boolean);
  if (!conds.length) return [];
  const rows = await db.select({ id: files.id }).from(files).where(and(inArray(files.id, clean), or(...conds)));
  return rows.map((r) => r.id);
}

export async function createEnquiry(v: Omit<typeof enquiries.$inferInsert, "reference">) {
  const reference = makeRef("ENQ");
  const [row] = await db.insert(enquiries).values({ ...v, reference }).returning();
  const label = ENQUIRY_TYPES[row.type] ?? row.type;
  await notifyTeam(`New ${label.toLowerCase()} — ${reference}`, [
    `${row.name}${row.business ? ` (${row.business})` : ""} · ${row.email} · ${row.phone}`,
    row.productInterest || row.category ? `Product: ${row.productInterest ?? row.category}` : "",
    row.quantity ? `Quantity: ${row.quantity}` : "",
    row.message ? `Message: ${row.message.slice(0, 500)}` : "",
  ].filter(Boolean), `${SITE_URL}/admin/enquiries/${row.id}`);
  await sendMail(row.email, `We received your request — ${reference}`, "Thanks — we've received your request.", [
    `Hi ${row.name.split(" ")[0]}, your ${label.toLowerCase()} reference is ${reference}.`,
    "Our team will review the details and get back to you during working hours (Monday – Saturday, 9 AM – 6 PM).",
  ]);
  return row;
}
