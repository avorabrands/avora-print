import Link from "next/link";
import Image from "next/image";
import { and, asc, eq, ilike, type SQL } from "drizzle-orm";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { bulkProductAction } from "@/app/actions/admin/catalog";
import { startingPrice } from "@/lib/pricing";
import { inr } from "@/lib/format";

export const metadata = { title: "Products" };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string; status?: string; mode?: string }> }) {
  await requireStaff("products");
  const sp = await searchParams;
  const where: SQL[] = [];
  if (sp.q) where.push(ilike(products.name, `%${sp.q}%`));
  if (sp.cat) where.push(eq(products.categoryId, Number(sp.cat)));
  if (sp.status) where.push(eq(products.status, sp.status));
  if (sp.mode) where.push(eq(products.priceMode, sp.mode));
  const [rows, cats] = await Promise.all([
    db.select({ p: products, c: categories.name }).from(products).innerJoin(categories, eq(categories.id, products.categoryId)).where(where.length ? and(...where) : undefined).orderBy(asc(categories.name), asc(products.sortOrder), asc(products.name)),
    db.select().from(categories).orderBy(asc(categories.name)),
  ]);
  return (
    <>
      <div className="admin__head"><h1>Products <span className="muted" style={{ fontSize: 16 }}>({rows.length})</span></h1><Link className="btn btn--primary btn--sm" href="/admin/products/new">Add product</Link></div>
      <form className="row" style={{ gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <input name="q" className="input" style={{ maxWidth: 240, height: 40 }} placeholder="Search name" defaultValue={sp.q} />
        <select name="cat" className="select" defaultValue={sp.cat ?? ""}><option value="">All categories</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select name="status" className="select" defaultValue={sp.status ?? ""}><option value="">Any status</option><option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option></select>
        <select name="mode" className="select" defaultValue={sp.mode ?? ""}><option value="">Any pricing</option><option value="configured">Online price</option><option value="quote">Quotation</option></select>
        <button className="btn btn--dark btn--sm">Filter</button>
      </form>
      <form action={bulkProductAction}>
        <div className="row" style={{ gap: 8, marginBottom: 10 }}>
          <select name="action" className="select" aria-label="Bulk action"><option value="activate">Set active</option><option value="archive">Archive</option><option value="bestseller">Mark bestseller</option><option value="unbestseller">Remove bestseller</option></select>
          <button className="btn btn--outline btn--sm">Apply to selected</button>
        </div>
        <div className="table-wrap"><table className="table">
          <thead><tr><th></th><th>Product</th><th>Category</th><th>Pricing</th><th>Stock</th><th>Status</th><th>Sold</th></tr></thead>
          <tbody>{rows.map(({ p, c }) => {
            const from = p.priceMode === "configured" ? startingPrice(p.options, p.pricing, p.quantity) : null;
            return (
              <tr key={p.id}>
                <td><input type="checkbox" name="ids" value={p.id} aria-label={`Select ${p.name}`} /></td>
                <td><div className="row" style={{ gap: 10 }}>{p.images[0] && <Image src={p.images[0].url} alt="" width={40} height={40} style={{ borderRadius: 6, objectFit: "cover" }} />}<div><Link className="link" href={`/admin/products/${p.id}`}>{p.name}</Link>{p.isBestseller && <span className="tag tag--soft" style={{ marginLeft: 6 }}>Bestseller</span>}<div className="xs muted">/{p.slug}</div></div></div></td>
                <td className="small">{c}</td>
                <td className="small">{from ? `from ${inr(from.unit, { decimals: true })}/unit` : "Quotation"}</td>
                <td className="small">{p.stock ?? "Made to order"}</td>
                <td><span className={`tag ${p.status === "active" ? "tag--success" : "tag--muted"}`}>{p.status}</span></td>
                <td className="small">{p.salesCount}</td>
              </tr>
            );
          })}</tbody>
        </table></div>
      </form>
      <p className="xs muted" style={{ marginTop: 8 }}>Sold count is updated from paid orders. {rows.length > 0 && <>Total listed: {rows.length}.</>}</p>
    </>
  );
}
