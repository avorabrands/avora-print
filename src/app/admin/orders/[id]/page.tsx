import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders, payments } from "@/lib/db/schema";
import { requireStaff, can } from "@/lib/auth";
import { loadOrderParts } from "@/lib/order-view";
import { OrderView } from "@/components/OrderView";
import { AdminForm } from "@/components/admin/AdminBits";
import { ProofSender } from "@/components/admin/ProofSender";
import { addOrderNote, recordOfflinePayment, setArtworkStatus, updateOrderStatus, updateTracking } from "@/app/actions/admin/orders";
import { dateFmt, inr, ORDER_STATUSES } from "@/lib/format";
import { canSendEmail } from "@/lib/mail";

export const metadata = { title: "Order" };

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireStaff("orders");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [o] = await db.select().from(orders).where(eq(orders.id, id));
  if (!o) notFound();
  const b = await loadOrderParts(o, true);
  const pays = await db.select().from(payments).where(eq(payments.orderId, o.id)).orderBy(desc(payments.createdAt));
  return (
    <div className="stack stack--lg">
      <div className="admin__head"><Link className="link small" href="/admin/orders">← All orders</Link><a download className="btn btn--outline btn--sm" href={`/api/admin/export?type=order&id=${o.id}`}>Download job sheet (CSV)</a></div>
      <div className="grid grid--3" style={{ alignItems: "start" }}>
        <section className="card card--pad">
          <h2 className="h4">Update status</h2>
          <AdminForm action={updateOrderStatus.bind(null, o.id)} submit="Update status">
            <div className="field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue={o.status}>{ORDER_STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select></div>
            <div className="field"><label htmlFor="snote">Note (optional)</label><textarea id="snote" name="note" className="textarea" style={{ minHeight: 70 }} /></div>
            <label className="checkbox small"><input type="checkbox" name="public" defaultChecked /> Show on customer timeline{canSendEmail() ? <> &amp; email them</> : null}</label>
          </AdminForm>
        </section>
        <section className="card card--pad">
          <h2 className="h4">Shipment tracking</h2>
          <AdminForm action={updateTracking.bind(null, o.id)} submit="Save tracking">
            <div className="field"><label htmlFor="tc">Courier</label><input id="tc" name="trackingCarrier" className="input" defaultValue={o.trackingCarrier ?? ""} /></div>
            <div className="field"><label htmlFor="tn">AWB / tracking no.</label><input id="tn" name="trackingNumber" className="input" defaultValue={o.trackingNumber ?? ""} /></div>
            <div className="field"><label htmlFor="tu">Tracking link</label><input id="tu" name="trackingUrl" className="input" defaultValue={o.trackingUrl ?? ""} placeholder="https://" /></div>
          </AdminForm>
        </section>
        <section className="card card--pad stack">
          <h2 className="h4">Payment</h2>
          <p className="small">Status: <strong>{o.paymentStatus}</strong> · method: {o.paymentMethod}{o.razorpayOrderId && <><br />Razorpay order: <code>{o.razorpayOrderId}</code></>}</p>
          {pays.map((p) => <p key={p.id} className="xs muted">{p.provider} · {p.providerPaymentId} · {inr(p.amount)} · {p.method} · {dateFmt(p.createdAt, true)}</p>)}
          {o.paymentStatus !== "paid" && (u.role === "admin" || u.role === "manager") && (
            <AdminForm action={recordOfflinePayment.bind(null, o.id)} submit="Record payment">
              <p className="xs muted">Use only after confirming the money in your Razorpay dashboard or bank statement.</p>
              <div className="field"><label htmlFor="pm">Method</label><select id="pm" name="method"><option value="payment-link">Razorpay payment link</option><option value="bank-transfer">Bank transfer / UPI</option><option value="other">Other</option></select></div>
              <div className="field"><label htmlFor="pr">Reference</label><input id="pr" name="reference" className="input" required /></div>
              <div className="field"><label htmlFor="pa">Amount received</label><input id="pa" name="amount" className="input" defaultValue={Number(o.total).toFixed(2)} /></div>
            </AdminForm>
          )}
        </section>
      </div>
      {can(u.role, "artwork") && (
        <section className="card card--pad stack">
          <h2 className="h4">Artwork &amp; proofs</h2>
          {b.items.map((it) => (
            <div key={it.id} className="grid grid--2" style={{ borderTop: "1px solid var(--line)", paddingTop: 16, alignItems: "start" }}>
              <div className="small">
                <strong>{it.productName}</strong> · qty {it.quantity} · artwork mode: {it.artworkMode}
                <AdminForm action={setArtworkStatus.bind(null, o.id, it.id)} submit="Save" className="row">
                  <select name="artworkStatus" className="select" defaultValue={it.artworkStatus}>{["awaiting", "in-review", "proof-sent", "approved", "changes-requested"].map((s) => <option key={s}>{s}</option>)}</select>
                </AdminForm>
              </div>
              <ProofSender orderId={o.id} itemId={it.id} />
            </div>
          ))}
        </section>
      )}
      <section className="card card--pad">
        <h2 className="h4">Add note</h2>
        <AdminForm action={addOrderNote.bind(null, o.id)} submit="Add note" resetOnSuccess>
          <textarea name="note" className="textarea" style={{ minHeight: 70 }} aria-label="Note" />
          <label className="checkbox small"><input type="checkbox" name="public" /> Visible to customer</label>
        </AdminForm>
      </section>
      <OrderView b={b} mode="admin" admin />
    </div>
  );
}
