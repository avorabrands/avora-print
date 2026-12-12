import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { ProfileForms } from "@/components/AccountForms";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

export default async function Profile() {
  const u = await requireUser("/account/profile");
  const [row] = await db.select().from(users).where(eq(users.id, u.id));
  return (<div className="stack"><h1 className="h2">Profile &amp; password</h1><ProfileForms user={{ name: row.name, email: row.email, phone: row.phone ?? "", company: row.company ?? "", gstin: row.gstin ?? "", marketing: row.marketingOptIn }} /></div>);
}
