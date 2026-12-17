import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { products, reviews } from "@/lib/db/schema";
import { requireStaff } from "@/lib/auth";
import { moderateReview } from "@/app/actions/admin/catalog";
import { dateFmt } from "@/lib/format";

export const metadata = { title: "Reviews" };

export default async function Reviews() {
  await requireStaff("content");
  const rows = await db.select({ r: reviews, p: products.name, slug: products.slug }).from(reviews).innerJoin(products, eq(products.id, reviews.productId)).orderBy(desc(reviews.createdAt));
  return (
    <div className="stack">
      <div className="admin__head"><h1>Customer reviews</h1></div>
      <p className="small muted">Reviews can be submitted only by customers for delivered orders. Approved reviews appear on product pages and (if any exist) on the homepage. Never add reviews that weren&apos;t written by real customers.</p>
      {rows.length === 0 ? <div className="card card--pad muted">No reviews yet.</div> : rows.map(({ r, p, slug }) => (
        <div key={r.id} className="card card--pad stack" style={{ gap: 6 }}>
          <div className="row row--between"><div><strong>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</strong> {r.title && <strong>· {r.title}</strong>}</div><span className={`tag ${r.status === "approved" ? "tag--success" : r.status === "pending" ? "tag--warn" : "tag--muted"}`}>{r.status}</span></div>
          <p className="small">{r.body}</p>
          <p className="xs muted">{r.authorName} · <Link className="link" href={`/products/${slug}`}>{p}</Link> · {dateFmt(r.createdAt)}{r.orderId ? " · verified order" : ""}</p>
          <div className="row" style={{ gap: 8 }}>
            {r.status !== "approved" && <form action={moderateReview.bind(null, r.id, "approved")}><button className="btn btn--primary btn--sm">Approve</button></form>}
            {r.status !== "rejected" && <form action={moderateReview.bind(null, r.id, "rejected")}><button className="btn btn--ghost btn--sm">Reject</button></form>}
          </div>
        </div>
      ))}
    </div>
  );
}
