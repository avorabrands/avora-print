import Link from "next/link";
import Image from "next/image";
import type { OrderBundle } from "@/lib/order-view";
import { dateFmt, inr, ORDER_STATUSES, PAYMENT_LABELS, statusLabel } from "@/lib/format";
import { OrderArtworkUpload, PayNow, ProofResponse, ReviewForm } from "./OrderClient";
import { FileIcon } from "./icons";

const ART_LABEL: Record<string, string> = { awaiting: "Awaiting artwork", "in-review": "Artwork in review", "proof-sent": "Proof sent — awaiting your approval", approved: "Artwork approved", "changes-requested": "Changes requested" };

export function OrderView({ b, mode, admin = false }: { b: OrderBundle; mode: string; admin?: boolean }) {
  const { order: o, items, events, proofs, files } = b;
  const statusEvents = events.filter((e) => e.status);
  const reached = new Set(statusEvents.map((e) => e.status));
  const cancelled = o.status === "cancelled";
  const payTag = o.paymentStatus === "paid" ? "tag--success" : o.paymentStatus === "failed" ? "tag--danger" : "tag--warn";
  return (
    <div className="stack stack--lg">
      <div className="row row--between" style={{ flexWrap: "wrap", gap: 12 }}>
        <div>
          <p className="eyebrow">Order {o.orderNumber}</p>
          <h1 className="h2">{cancelled ? "Order cancelled" : statusLabel(o.status)}</h1>
          <p className="muted small">Placed {dateFmt(o.createdAt, true)}</p>
        </div>
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <span className={`tag ${payTag}`}>{PAYMENT_LABELS[o.paymentStatus] ?? o.paymentStatus}</span>
          {o.paymentStatus === "paid" && !admin && <Link className="btn btn--outline btn--sm" href={`/order/${o.orderNumber}/receipt`}>{o.invoiceNumber ? "Tax invoice" : "Payment receipt"}</Link>}
        </div>
      </div>

      {o.paymentStatus !== "paid" && !cancelled && !admin && (
        <div className="alert alert--warn stack" style={{ gap: 8 }}>
          {mode === "razorpay" ? (
            <><strong>Payment pending.</strong><span className="small">Your order is saved. Complete the payment to start production.</span><div><PayNow orderNumber={o.orderNumber} email={o.email} mode={mode} /></div></>
          ) : (
            <><strong>Awaiting payment.</strong><span className="small">Our team will send a secure payment link to {o.email}. Production starts after payment and artwork approval.</span></>
          )}
        </div>
      )}

      <div className="grid grid--2" style={{ alignItems: "start" }}>
        <section className="card card--pad">
          <h2 className="h4" style={{ marginBottom: 16 }}>Order progress</h2>
          {statusEvents.length === 0 ? <p className="muted small">No updates yet.</p> : (
            <ol className="timeline">
              {statusEvents.map((e) => (
                <li key={e.id}>
                  <span className="dot" aria-hidden />
                  <strong>{statusLabel(e.status!)}</strong>
                  <div className="small muted">{dateFmt(e.createdAt, true)}</div>
                  {e.note && <div className="small">{e.note}</div>}
                </li>
              ))}
              {!cancelled && ORDER_STATUSES.filter((s) => s.key !== "cancelled" && !reached.has(s.key) && ORDER_STATUSES.findIndex((x) => x.key === s.key) > ORDER_STATUSES.findIndex((x) => x.key === o.status)).map((s) => (
                <li key={s.key} data-pending="true"><span className="dot" aria-hidden /><span>{s.label}</span></li>
              ))}
            </ol>
          )}
          {o.trackingNumber && (
            <p className="small" style={{ marginTop: 12 }}>Shipment: {o.trackingCarrier} · {o.trackingUrl ? <a className="link" href={o.trackingUrl} target="_blank" rel="noopener noreferrer">{o.trackingNumber}</a> : o.trackingNumber}</p>
          )}
          {events.filter((e) => !e.status && e.note).length > 0 && (
            <>
              <h3 className="h4" style={{ margin: "20px 0 8px", fontSize: 15 }}>Updates</h3>
              <ul className="small stack" style={{ listStyle: "none", gap: 6 }}>
                {events.filter((e) => !e.status && e.note).map((e) => <li key={e.id}><span className="muted">{dateFmt(e.createdAt, true)} · </span>{e.note}{admin && !e.isPublic && <span className="tag tag--muted" style={{ marginLeft: 6 }}>internal</span>}</li>)}
              </ul>
            </>
          )}
        </section>
        <section className="card card--pad stack small">
          <h2 className="h4">Details</h2>
          <div><div className="muted">Customer</div>{o.customerName} · {o.email} · {o.phone}{o.company && <><br />{o.company}</>}{o.gstin && <> · GSTIN {o.gstin}</>}</div>
          <div><div className="muted">Delivery address</div>{o.shippingAddress.name}, {o.shippingAddress.line1}{o.shippingAddress.line2 ? `, ${o.shippingAddress.line2}` : ""}{o.shippingAddress.landmark ? ` (near ${o.shippingAddress.landmark})` : ""}, {o.shippingAddress.city}, {o.shippingAddress.state} {o.shippingAddress.pincode} · {o.shippingAddress.phone}</div>
          <div><div className="muted">Delivery method</div>{o.deliveryMethod}</div>
          {o.customerNotes && <div><div className="muted">Notes</div>{o.customerNotes}</div>}
          <div className="price-box" style={{ marginTop: 8 }}>
            <div className="price-row"><span>Subtotal</span><span>{inr(o.subtotal, { decimals: true })}</span></div>
            {Number(o.discount) > 0 && <div className="price-row"><span>Discount{o.couponCode ? ` (${o.couponCode})` : ""}</span><span>−{inr(o.discount, { decimals: true })}</span></div>}
            <div className="price-row"><span>GST</span><span>{inr(o.tax, { decimals: true })}</span></div>
            <div className="price-row"><span>Delivery</span><span>{Number(o.shipping) === 0 ? "Free" : inr(o.shipping, { decimals: true })}</span></div>
            <div className="price-row price-row--total"><span>Total</span><span>{inr(o.total, { decimals: true })}</span></div>
          </div>
        </section>
      </div>

      <section>
        <h2 className="h3" style={{ marginBottom: 8 }}>Items &amp; artwork</h2>
        {items.map((it) => {
          const itemProofs = proofs.filter((p) => p.orderItemId === it.id);
          const canUpload = !admin && !cancelled && !["printing", "quality-check", "ready-for-dispatch", "shipped", "delivered"].includes(o.status) && it.artworkMode !== "design-service";
          return (
            <article key={it.id} className="cart-line" style={{ gridTemplateColumns: "88px 1fr auto" }}>
              <div className="cart-line__img" style={{ width: 88, height: 88 }}>{it.image && <Image src={it.image} alt="" width={176} height={176} />}</div>
              <div>
                <h3 className="h4">{it.productSlug && !admin ? <Link href={`/products/${it.productSlug}`}>{it.productName}</Link> : it.productName}</h3>
                <p className="small muted">{it.options.map((x) => `${x.label}: ${x.value}`).join(" · ")} · Qty {it.quantity.toLocaleString("en-IN")}</p>
                <p className="small" style={{ marginTop: 6 }}><span className="tag tag--soft">{it.artworkMode === "design-service" && it.artworkStatus === "awaiting" ? "Design by Avora — our designer will contact you" : ART_LABEL[it.artworkStatus] ?? it.artworkStatus}</span></p>
                {it.artworkFileIds.length > 0 && (
                  <ul className="file-list" style={{ marginTop: 8 }}>
                    {it.artworkFileIds.map((fid) => files[fid] && <li key={fid} className="file-item"><FileIcon size={16} /><a className="file-item__name link" href={`/api/files/${fid}`} target="_blank" rel="noopener">{files[fid].name}</a></li>)}
                  </ul>
                )}
                {it.notes && <p className="small muted">Notes: {it.notes}</p>}
                {itemProofs.map((p) => (
                  <div key={p.id} className="card card--pad" style={{ marginTop: 10, padding: 14 }}>
                    <div className="row row--between small"><strong>Proof v{p.version}</strong><span className={`tag ${p.status === "approved" ? "tag--success" : p.status === "pending" ? "tag--warn" : "tag--muted"}`}>{p.status === "pending" ? "Awaiting your response" : p.status === "approved" ? "Approved" : "Changes requested"}</span></div>
                    {p.message && <p className="small" style={{ marginTop: 6 }}>{p.message}</p>}
                    {files[p.fileId] && <p className="small" style={{ marginTop: 6 }}><a className="link" href={`/api/files/${p.fileId}`} target="_blank" rel="noopener">View proof: {files[p.fileId].name}</a></p>}
                    {p.customerComment && <p className="small muted">Your comment: {p.customerComment}</p>}
                    {p.status === "pending" && !admin && <ProofResponse proofId={p.id} />}
                  </div>
                ))}
                {!admin && o.status === "delivered" && it.productId && <ReviewForm orderId={o.id} itemId={it.id} />}
                {canUpload && (it.artworkStatus === "awaiting" || it.artworkStatus === "changes-requested") && <OrderArtworkUpload orderId={o.id} itemId={it.id} />}
              </div>
              <div className="cart-line__price"><strong>{inr(it.lineTotal, { decimals: true })}</strong></div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
