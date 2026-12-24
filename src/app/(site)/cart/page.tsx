import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getCartView, hasActiveCoupons } from "@/lib/cart";
import { getCurrentUser } from "@/lib/auth";
import { inr } from "@/lib/format";
import { CartArtwork, CartLineControls, CouponBox, Totals } from "@/components/CartClient";
import { CartIcon, ShieldIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const { lines, totals } = await getCartView();
  const user = await getCurrentUser();
  const showCoupon = await hasActiveCoupons();
  if (!lines.length)
    return (
      <div className="container">
        <div className="empty">
          <CartIcon size={48} />
          <h1>Your cart is empty</h1>
          <p>Browse business cards, packaging, apparel, gifts and more, then come back here to check out.</p>
          <div className="row" style={{ gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link className="btn btn--primary" href="/products">Explore products</Link>
            <Link className="btn btn--outline" href="/bulk-orders">Get a bulk quote</Link>
          </div>
        </div>
      </div>
    );
  const blocked = lines.some((l) => l.error);
  return (
    <div className="container">
      <h1 className="h2" style={{ margin: "32px 0 4px" }}>Your cart</h1>
      <p className="muted">{lines.length} item{lines.length > 1 ? "s" : ""} · prices are recalculated on the server at checkout.</p>
      <div className="cart-layout">
        <section aria-label="Cart items">
          {lines.map((l) => (
            <article key={l.id} className="cart-line">
              <Link href={`/products/${l.slug}`} className="cart-line__img">
                {l.image && <Image src={l.image} alt={l.name} width={224} height={224} />}
              </Link>
              <div>
                <h2 className="h4"><Link href={`/products/${l.slug}`}>{l.name}</Link></h2>
                <ul className="small muted" style={{ listStyle: "none", margin: "6px 0 10px", display: "grid", gap: 2 }}>
                  {l.optionLabels.map((o) => <li key={o.label}>{o.label}: <span style={{ color: "var(--ink-2)" }}>{o.value}</span></li>)}
                  <li>Unit price: {inr(l.unitPrice, { decimals: true })} + GST {l.gstRate}%</li>
                </ul>
                <CartLineControls id={l.id} quantity={l.quantity} min={l.quantityConfig.min} step={l.quantityConfig.step} max={l.quantityConfig.max} />
                <CartArtwork id={l.id} mode={l.artworkMode} files={l.artwork} requires={true} />
                {l.notes && <p className="small muted" style={{ marginTop: 6 }}>Notes: {l.notes}</p>}
                <Link className="link small" href={`/products/${l.slug}?edit=${l.id}`}>Edit options</Link>
                {l.error && <div className="alert alert--error small" style={{ marginTop: 10 }}>{l.error}</div>}
              </div>
              <div className="cart-line__price"><strong>{inr(l.subtotal, { decimals: true })}</strong></div>
            </article>
          ))}
          <p style={{ marginTop: 20 }}><Link className="arrow-link" href="/products">Continue shopping</Link></p>
        </section>
        <aside className="summary card card--pad stack" aria-label="Order summary">
          <h2 className="h4">Order summary</h2>
          {showCoupon && <CouponBox applied={totals.coupon} error={totals.couponError} />}
          <Totals t={totals}>
            {blocked && <div className="alert alert--warn small" style={{ marginTop: 12 }}>Fix the highlighted items before checking out.</div>}
            {blocked ? <button className="btn btn--primary btn--block btn--lg" disabled style={{ marginTop: 16 }}>Proceed to checkout</button>
              : <Link className="btn btn--primary btn--block btn--lg" href={user ? "/checkout" : "/login?next=/checkout&reason=checkout"} style={{ marginTop: 16 }}>{user ? "Proceed to checkout" : "Log in to checkout"}</Link>}
            {!blocked && !user && <p className="small muted center" style={{ marginTop: 8 }}>New here? You can create an account in a minute. Your cart and uploaded artwork are kept.</p>}
          </Totals>
          <p className="small muted row" style={{ gap: 8 }}><ShieldIcon size={18} /> Payments are processed securely by Razorpay. We never see or store your card details.</p>
          <p className="small muted">Delivery fee shown for the default method; you can change it at checkout.</p>
        </aside>
      </div>
    </div>
  );
}
