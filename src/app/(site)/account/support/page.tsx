import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { enquiries } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { dateFmt, ENQUIRY_TYPES } from "@/lib/format";

export const metadata: Metadata = { title: "Support requests", robots: { index: false } };

export default async function Support() {
  const u = await requireUser("/account/support");
  const rows = await db.select().from(enquiries).where(or(eq(enquiries.userId, u.id), eq(enquiries.email, u.email))).orderBy(desc(enquiries.createdAt));
  return (
    <div className="stack">
      <div className="row row--between"><h1 className="h2">Support &amp; enquiries</h1><Link className="btn btn--primary btn--sm" href="/contact">New request</Link></div>
      {rows.length === 0 ? <div className="card card--pad muted">You haven&apos;t sent any requests yet.</div> : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Reference</th><th>Type</th><th>Subject</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>{rows.map((e) => <tr key={e.id}><td>{e.reference}</td><td>{ENQUIRY_TYPES[e.type] ?? e.type}</td><td>{e.productInterest ?? e.category ?? "—"}</td><td><span className="tag tag--soft">{e.status}</span></td><td>{dateFmt(e.createdAt)}</td></tr>)}</tbody>
        </table></div>
      )}
    </div>
  );
}
