import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth";
import { dateFmt } from "@/lib/format";
import { FileIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Artwork files", robots: { index: false } };

export default async function ArtworkFiles() {
  const u = await requireUser("/account/artwork");
  const rows = await db.select().from(files).where(eq(files.userId, u.id)).orderBy(desc(files.createdAt));
  return (
    <div className="stack">
      <h1 className="h2">Artwork files</h1>
      <p className="muted">Files you&apos;ve uploaded for orders and enquiries. They&apos;re private to you and our production team.</p>
      {rows.length === 0 ? <div className="card card--pad muted">No files uploaded yet.</div> : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>File</th><th>Type</th><th>Size</th><th>Uploaded</th></tr></thead>
          <tbody>{rows.map((f) => <tr key={f.id}><td><a className="link row" style={{ gap: 6 }} href={`/api/files/${f.id}`} target="_blank" rel="noopener"><FileIcon size={16} />{f.originalName}</a></td><td>{f.purpose}</td><td>{(f.size / 1048576).toFixed(2)} MB</td><td>{dateFmt(f.createdAt)}</td></tr>)}</tbody>
        </table></div>
      )}
    </div>
  );
}
