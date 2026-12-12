import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadOrder } from "@/lib/order-view";
import { getSettings } from "@/lib/settings";
import { dateFmt, inr } from "@/lib/format";
import { PrintButton } from "@/components/PrintButton";

export const metadata: Metadata = { title: "Receipt", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Receipt({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const b = await loadOrder(decodeURIComponent(orderNumber).toUpperCase());
  if (!b || b.order.paymentStatus !== "paid") notFound();
  const { contact, tax } = await getSettings();
  const o = b.order;
  const isInvoice = !!(o.invoiceNumber && tax.gstin);
  const sameState = (o.billingAddress ?? o.shippingAddress).state.toLowerCase() === "karnataka";
  return (
    <div className="container" style={{ maxWidth: 860, paddingTop: 32, paddingBottom: 72 }}>
      <div className="row row--between" style={{ marginBottom: 24 }}><h1 className="h2">{isInvoice ? "Tax invoice" : "Payment receipt"}</h1><PrintButton /></div>
      <div className="card card--pad stack">
        <div className="row row--between small" style={{ alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div><strong style={{ fontSize: 16 }}>Avora Print</strong> — a unit of Avora Brands<br />{contact.address}<br />{contact.email} · {contact.phone}{tax.gstin && <><br />GSTIN: {tax.gstin}</>}</div>
          <div style={{ textAlign: "right" }}>{isInvoice && <>Invoice no: <strong>{o.invoiceNumber}</strong><br /></>}Order: <strong>{o.orderNumber}</strong><br />Date: {dateFmt(o.paidAt ?? o.createdAt)}</div>
        </div>
        <div className="small"><div className="muted">Billed to</div>{o.company ?? o.customerName}{o.gstin && <> · GSTIN {o.gstin}</>}<br />{(() => { const a = o.billingAddress ?? o.shippingAddress; return `${a.line1}${a.line2 ? `, ${a.line2}` : ""}, ${a.city}, ${a.state} ${a.pincode}`; })()}</div>
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Item</th><th>Qty</th><th>GST %</th><th style={{ textAlign: "right" }}>Amount</th></tr></thead>
          <tbody>{b.items.map((i) => <tr key={i.id}><td>{i.productName}<div className="xs muted">{i.options.map((x) => `${x.label}: ${x.value}`).join(" · ")}</div></td><td>{i.quantity}</td><td>{Number(i.gstRate)}</td><td style={{ textAlign: "right" }}>{inr(i.lineTotal, { decimals: true })}</td></tr>)}</tbody>
        </table></div>
        <div className="price-box" style={{ maxWidth: 360, marginLeft: "auto" }}>
          <div className="price-row"><span>Subtotal</span><span>{inr(o.subtotal, { decimals: true })}</span></div>
          {Number(o.discount) > 0 && <div className="price-row"><span>Discount</span><span>−{inr(o.discount, { decimals: true })}</span></div>}
          {sameState ? (<><div className="price-row"><span>CGST</span><span>{inr(Number(o.tax) / 2, { decimals: true })}</span></div><div className="price-row"><span>SGST</span><span>{inr(Number(o.tax) / 2, { decimals: true })}</span></div></>)
            : <div className="price-row"><span>IGST</span><span>{inr(o.tax, { decimals: true })}</span></div>}
          <div className="price-row"><span>Delivery</span><span>{inr(o.shipping, { decimals: true })}</span></div>
          <div className="price-row price-row--total"><span>Total paid</span><span>{inr(o.total, { decimals: true })}</span></div>
        </div>
        {!isInvoice && <p className="xs muted">This is a payment receipt. A GST tax invoice will be issued by Avora Brands where applicable.</p>}
      </div>
    </div>
  );
}
