import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { activityLog } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { dateFmt } from "@/lib/format";

export const metadata = { title: "Activity log" };

export default async function Activity() {
  await requireStaff("reports");
  const rows = await db.select().from(activityLog).orderBy(desc(activityLog.createdAt)).limit(300);
  return (
    <>
      <div className="admin__head"><h1>Activity log</h1></div>
      <div className="table-wrap"><table className="table"><thead><tr><th>When</th><th>Who</th><th>Action</th><th>Item</th></tr></thead>
        <tbody>{rows.length === 0 ? <tr><td colSpan={4} className="muted">No activity yet.</td></tr> : rows.map((a) => <tr key={a.id}><td className="small nowrap">{dateFmt(a.createdAt, true)}</td><td>{a.actorName}</td><td>{a.action}</td><td className="small">{a.entity}{a.entityId ? ` #${a.entityId}` : ""}</td></tr>)}</tbody></table></div>
    </>
  );
}
