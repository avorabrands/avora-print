import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { AdminForm } from "@/components/admin/AdminBits";
import { savePage } from "@/app/actions/admin/settings";
import { dateFmt } from "@/lib/format";

export const metadata = { title: "Pages & policies" };

export default async function Pages() {
  await requireStaff("content");
  const rows = await db.select().from(pages).orderBy(asc(pages.slug));
  return (
    <div className="stack">
      <div className="admin__head"><div><Link className="link small" href="/admin/content">← Content</Link><h1>Pages &amp; policies</h1></div></div>
      <p className="small muted">Formatting: <code>## Heading</code>, <code>- list item</code>, <code>**bold**</code>, <code>[link](/path)</code>. Policies were drafted as starting points — have them reviewed before launch.</p>
      {rows.map((p) => (
        <details key={p.slug} className="card card--pad">
          <summary style={{ cursor: "pointer" }}><strong>{p.title}</strong> <span className="small muted">/{p.slug} · updated {dateFmt(p.updatedAt)}</span> <Link className="link small" href={`/${p.slug}`} target="_blank">view</Link></summary>
          <div style={{ marginTop: 12 }}><AdminForm action={savePage.bind(null, p.slug)}>
            <div className="field"><label>Title</label><input name="title" className="input" defaultValue={p.title} /></div>
            <div className="field"><label>Content</label><textarea name="body" className="textarea" style={{ minHeight: 360, fontFamily: "ui-monospace, monospace", fontSize: 13 }} defaultValue={p.body} /></div>
          </AdminForm></div>
        </details>
      ))}
    </div>
  );
}
