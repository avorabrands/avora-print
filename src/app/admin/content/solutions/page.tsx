import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { solutions } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { AdminForm } from "@/components/admin/AdminBits";
import { saveSolution } from "@/app/actions/admin/settings";

export const metadata = { title: "Business solutions" };

export default async function Solutions() {
  await requireStaff("content");
  const rows = await db.select().from(solutions).orderBy(asc(solutions.sortOrder));
  return (
    <div className="stack">
      <div className="admin__head"><div><Link className="link small" href="/admin/content">← Content</Link><h1>Business solution pages</h1></div></div>
      {rows.map((s) => (
        <details key={s.id} className="card card--pad">
          <summary style={{ cursor: "pointer" }}><strong>{s.name}</strong> <span className="small muted">/business-solutions/{s.slug}</span></summary>
          <div style={{ marginTop: 12 }}><AdminForm action={saveSolution.bind(null, s.id)}>
            <div className="form-row form-row--3"><div className="field"><label>Name</label><input name="name" className="input" defaultValue={s.name} /></div><div className="field"><label>Short name</label><input name="shortName" className="input" defaultValue={s.shortName} /></div><div className="field"><label>Sort</label><input name="sortOrder" type="number" className="input" defaultValue={s.sortOrder} /></div></div>
            <div className="field"><label>Summary</label><input name="summary" className="input" defaultValue={s.summary} /></div>
            <div className="field"><label>Image</label><input name="image" className="input" defaultValue={s.image} /></div>
            <div className="field"><label>Product slugs (comma-separated)</label><input name="productSlugs" className="input" defaultValue={s.productSlugs.join(", ")} /></div>
            <div className="field"><label>Page content (JSON)</label><textarea name="content" className="textarea" style={{ minHeight: 320, fontFamily: "ui-monospace, monospace", fontSize: 13 }} defaultValue={JSON.stringify(s.content, null, 2)} /></div>
            <label className="checkbox small"><input type="checkbox" name="isActive" defaultChecked={s.isActive} /> Active</label>
          </AdminForm></div>
        </details>
      ))}
    </div>
  );
}
