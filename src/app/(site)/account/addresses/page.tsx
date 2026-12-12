import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { addresses } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { AddressBook } from "@/components/AccountForms";

export const metadata: Metadata = { title: "Addresses", robots: { index: false } };

export default async function Addresses() {
  const u = await requireUser("/account/addresses");
  const rows = await db.select().from(addresses).where(eq(addresses.userId, u.id)).orderBy(desc(addresses.isDefault), desc(addresses.createdAt));
  return (<div className="stack"><h1 className="h2">Saved addresses</h1><AddressBook items={rows.map((r) => ({ id: r.id, label: r.label, isDefault: r.isDefault, data: r.data }))} /></div>);
}
