"use client";
import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { ProductOption, PricingConfig, QuantityConfig } from "@/lib/db/schema";
import { calculatePrice, defaultSelections, tierUnitPrice, validateQuantity } from "@/lib/pricing";
import { inr, SITE_URL } from "@/lib/format";
import { addToCart } from "@/app/actions/cart";
import { submitProductQuote } from "@/app/actions/forms";
import { Uploader, type Uploaded } from "./Uploader";
import { WishlistButton } from "./WishlistButton";
import { SpamGuard, SubmitButton, FieldError, FormAlert, type FormState } from "./FormBits";
import { PaletteIcon, WhatsAppIcon } from "./icons";

type Props = {
  product: {
    id: number; slug: string; name: string; categoryName: string; options: ProductOption[]; quantity: QuantityConfig; pricing: PricingConfig | null;
    priceMode: string; gstRate: number; requiresArtwork: boolean; allowArtworkLater: boolean; stock: number | null;
  };
  shipping: { fee: number; freeAbove: number | null } | null;
  uploads: { maxSizeMb: number; allowed: string[] };
  whatsapp: string;
  saved: boolean;
  edit?: { itemId: number; options: Record<string, string>; quantity: number; artwork: Uploaded[]; artworkMode: string; notes: string | null };
  user: { name: string; email: string; phone: string | null } | null;
};

export function Configurator({ product: p, shipping, uploads, whatsapp, saved, edit, user }: Props) {
  const router = useRouter();
  const [sel, setSel] = useState<Record<string, string>>(edit?.options ?? defaultSelections(p.options));
  // Only offer quick-pick quantities the pricing rules accept, so the page never opens on an invalid quantity.
  const presets = useMemo(() => (p.quantity.presets ?? []).filter((n) => validateQuantity(p.quantity, n) === null), [p.quantity]);
  const [qty, setQty] = useState<number>(edit?.quantity ?? presets[0] ?? p.quantity.min);
  const [qtyText, setQtyText] = useState(String(edit?.quantity ?? presets[0] ?? p.quantity.min));
  const [files, setFiles] = useState<Uploaded[]>(edit?.artwork ?? []);
  const [mode, setMode] = useState<"upload" | "later" | "design-service">((edit?.artworkMode as "upload") ?? "upload");
  const [notes, setNotes] = useState(edit?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const quoteOnly = p.priceMode !== "configured" || !p.pricing;

  const price = useMemo(() => calculatePrice({ options: p.options, pricing: p.pricing, quantity: p.quantity, gstRate: p.gstRate, selected: sel, qty }), [p, sel, qty]);
  const deliveryFee = shipping && price.ok ? (shipping.freeAbove !== null && price.subtotal >= shipping.freeAbove ? 0 : shipping.fee) : null;

  useEffect(() => {
    document.body.classList.add("has-sticky");
    return () => document.body.classList.remove("has-sticky");
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const step = p.quantity.step ?? 1;
  const setQuantity = (n: number) => {
    const v = Math.max(p.quantity.min, Math.round(n));
    setQty(v);
    setQtyText(String(v));
  };

  const submit = (buyNow: boolean) => {
    setError(null);
    if (!price.ok) return setError(price.error ?? "Please check your selections.");
    if (p.requiresArtwork && mode === "upload" && files.length === 0) {
      return setError(p.allowArtworkLater ? "Upload your artwork, or choose “Upload later” / “Design for me” below." : "Please upload your artwork to continue.");
    }
    start(async () => {
      const r = await addToCart({ productId: p.id, options: sel, quantity: qty, artworkFileIds: files.map((f) => f.id), artworkMode: mode, notes, replaceItemId: edit?.itemId });
      if (!r.ok) return setError(r.error ?? "Couldn't add to cart.");
      if (buyNow) router.push("/checkout");
      else if (edit) router.push("/cart");
      else setToast(`${p.name} added to your cart.`);
    });
  };

  const waText = `Hi Avora Print, I have a question about ${p.name}.\nOptions: ${price.selectedLabels.map((l) => `${l.label}: ${l.value}`).join(", ")}\nQuantity: ${qty}\n${SITE_URL}/products/${p.slug}`;
  const tierHint = useMemo(() => {
    if (!p.pricing) return null;
    const next = [...p.pricing.tiers].sort((a, b) => a.min - b.min).find((t) => t.min > qty);
    if (!next) return null;
    const now = tierUnitPrice(p.pricing, qty);
    return now > next.unitPrice ? `Order ${next.min}+ to lower the base price to ${inr(next.unitPrice, { decimals: true })} per ${p.quantity.unitLabel?.replace(/s$/, "") ?? "piece"}.` : null;
  }, [p, qty]);

  return (
    <div>
      {/* Options */}
      {p.options.map((o) => (
        <fieldset key={o.key} className="opt" style={{ border: 0 }}>
          <legend className="opt__label" style={{ width: "100%" }}>
            <span>{o.label}</span>
            {o.help && <span className="opt__help">{o.help}</span>}
          </legend>
          {o.type === "select" ? (
            <select className="field-select" aria-label={o.label} value={sel[o.key] ?? ""} onChange={(e) => setSel({ ...sel, [o.key]: e.target.value })}>
              {o.choices.map((c) => (
                <option key={c.value} value={c.value}>{c.label}{!quoteOnly ? choiceHint(c) : ""}</option>
              ))}
            </select>
          ) : o.type === "swatch" ? (
            <div className="swatches" role="radiogroup" aria-label={o.label}>
              {o.choices.map((c) => (
                <label key={c.value} className="swatch" title={c.label}>
                  <input type="radio" name={o.key} value={c.value} checked={sel[o.key] === c.value} onChange={() => setSel({ ...sel, [o.key]: c.value })} aria-label={c.label} />
                  <span style={{ background: c.swatch }} />
                </label>
              ))}
              <span className="small muted" style={{ alignSelf: "center" }}>{o.choices.find((c) => c.value === sel[o.key])?.label}</span>
            </div>
          ) : (
            <div className="radios" role="radiogroup" aria-label={o.label}>
              {o.choices.map((c) => (
                <label key={c.value} className="radio-pill">
                  <input type="radio" name={o.key} value={c.value} checked={sel[o.key] === c.value} onChange={() => setSel({ ...sel, [o.key]: c.value })} />
                  <span>{c.label}{!quoteOnly && choiceHint(c) && <small>{choiceHint(c)}</small>}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
      ))}

      {/* Quantity */}
      <div className="opt">
        <div className="opt__label"><label htmlFor="qty">Quantity{p.quantity.unitLabel ? ` (${p.quantity.unitLabel})` : ""}</label><span className="opt__help">Minimum {p.quantity.min}{step > 1 ? `, steps of ${step}` : ""}</span></div>
        <div className="qty">
          <div className="stepper">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(qty - step)}>−</button>
            <input id="qty" inputMode="numeric" value={qtyText} onChange={(e) => { setQtyText(e.target.value.replace(/\D/g, "")); const n = Number(e.target.value); if (n) setQty(n); }} onBlur={() => setQuantity(Number(qtyText) || p.quantity.min)} aria-describedby="qty-hint" />
            <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(qty + step)}>+</button>
          </div>
          {presets.length > 0 && (
            <div className="radios">
              {presets.map((n) => (
                <label key={n} className="radio-pill"><input type="radio" name="qty-preset" checked={qty === n} onChange={() => setQuantity(n)} /><span>{n}</span></label>
              ))}
            </div>
          )}
        </div>
        <p id="qty-hint" className="hint mt-8">{tierHint ?? (quoteOnly ? "Need a different quantity? Enter it above and we'll quote for it." : "Bigger quantity? Unit price drops automatically at higher tiers.")}</p>
      </div>

      {quoteOnly ? (
        <QuoteForm p={p} sel={sel} qty={qty} labels={price.selectedLabels} uploads={uploads} user={user} whatsapp={whatsapp} waText={waText} />
      ) : (
        <>
          {/* Artwork */}
          {p.requiresArtwork && (
            <div className="opt">
              <div className="opt__label"><span>Artwork</span><Link href="#artwork-guide" className="opt__help link">Artwork requirements</Link></div>
              <div className="segmented" role="radiogroup" aria-label="How will you provide artwork?">
                {([["upload", "Upload now"], ...(p.allowArtworkLater ? [["later", "Upload after ordering"]] : []), ["design-service", "Design it for me"]] as [typeof mode, string][]).map(([v, l]) => (
                  <label key={v} className="radio-pill"><input type="radio" name="artmode" checked={mode === v} onChange={() => setMode(v)} /><span style={{ width: "100%", justifyContent: "center" }}>{l}</span></label>
                ))}
              </div>
              <div className="mt-16">
                {mode === "upload" && <Uploader value={files} onChange={setFiles} maxSizeMb={uploads.maxSizeMb} allowed={uploads.allowed} />}
                {mode === "later" && <p className="alert alert--info small">You can upload artwork from <strong>My Account → Orders</strong> after checkout. Production starts once your file is approved.</p>}
                {mode === "design-service" && <p className="alert alert--info small">Our designers will contact you after you order to collect your logo, text and references. Design charges, if any, are confirmed with you before work begins. You approve the proof before printing.</p>}
              </div>
              <label htmlFor="notes" className="label small mt-16" style={{ display: "block", fontWeight: 600 }}>Notes for our team <span className="muted" style={{ fontWeight: 400 }}>(optional)</span></label>
              <textarea id="notes" className="textarea mt-8" style={{ minHeight: 70 }} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="E.g. size split for T-shirts, names for cards, Pantone references…" />
            </div>
          )}

          {/* Price */}
          <div className="price-box" aria-live="polite">
            {price.ok ? (
              <>
                <div className="price-row"><span>Unit price</span><span>{inr(price.unitPrice, { decimals: true })} × {qty}</span></div>
                {price.flat > 0 && <div className="price-row"><span>One-time setup</span><span>{inr(price.flat)}</span></div>}
                <div className="price-row"><span>Subtotal</span><span>{inr(price.subtotal)}</span></div>
                <div className="price-row"><span>GST ({price.gstRate}%)</span><span>{inr(price.tax)}</span></div>
                <div className="price-row"><span>Delivery</span><span>{deliveryFee === null ? "Calculated at checkout" : deliveryFee === 0 ? "Free (standard)" : `${inr(deliveryFee)} (standard)`}</span></div>
                <div className="price-row price-row--total"><span>Estimated total</span><span>{inr(price.total + (deliveryFee ?? 0))}</span></div>
                <p className="xs muted mt-8">Final total confirmed at checkout based on delivery method and any coupon.</p>
              </>
            ) : (
              <p className="err">{price.error}</p>
            )}
          </div>
          {p.stock !== null && p.stock < 50 && <p className="small mt-8" style={{ color: "var(--warn)" }}>{p.stock > 0 ? `Only ${p.stock} left in stock.` : "Currently out of stock."}</p>}
          {error && <div className="alert alert--error mt-16" role="alert">{error}</div>}
          <div className="actions-row">
            <button className="btn btn--outline btn--lg" disabled={pending || !price.ok} onClick={() => submit(false)}>{pending ? <span className="spinner" /> : edit ? "Update cart item" : "Add to Cart"}</button>
            <button className="btn btn--primary btn--lg" disabled={pending || !price.ok} onClick={() => submit(true)}>Buy Now</button>
          </div>
          <div className="sticky-buy">
            <div><div className="xs muted">Estimated</div><strong>{price.ok ? inr(price.total) : "-"}</strong></div>
            <button className="btn btn--primary" disabled={pending || !price.ok} onClick={() => submit(false)}>{edit ? "Update item" : "Add to Cart"}</button>
          </div>
          <div className="sub-actions">
            <WishlistButton productId={p.id} saved={saved} variant="text" />
            <Link href={`/design-services?product=${encodeURIComponent(p.name)}`}><PaletteIcon size={18} /> Request custom design</Link>
            <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener"><WhatsAppIcon size={18} /> Ask on WhatsApp</a>
            <Link href={`/bulk-orders?product=${encodeURIComponent(p.name)}&category=${encodeURIComponent(p.categoryName)}`}>Bulk quote</Link>
          </div>
        </>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast} <Link href="/cart">View cart</Link> <Link href="/checkout">Checkout</Link>
        </div>
      )}
    </div>
  );
}

function choiceHint(c: { unitDelta?: number; multiplier?: number; flat?: number }) {
  const parts: string[] = [];
  if (c.unitDelta && c.unitDelta > 0) parts.push(`+${inr(c.unitDelta, { decimals: true })}/pc`);
  if (c.unitDelta && c.unitDelta < 0) parts.push(`−${inr(-c.unitDelta, { decimals: true })}/pc`);
  if (c.multiplier && c.multiplier !== 1) parts.push(c.multiplier > 1 ? `+${Math.round((c.multiplier - 1) * 100)}%` : `−${Math.round((1 - c.multiplier) * 100)}%`);
  if (c.flat) parts.push(`+${inr(c.flat)} setup`);
  return parts.length ? ` (${parts.join(", ")})` : "";
}

function QuoteForm({ p, sel, qty, labels, uploads, user, whatsapp, waText }: { p: Props["product"]; sel: Record<string, string>; qty: number; labels: { label: string; value: string }[]; uploads: Props["uploads"]; user: Props["user"]; whatsapp: string; waText: string }) {
  const [state, action] = useActionState<FormState, FormData>(submitProductQuote, null);
  const [files, setFiles] = useState<Uploaded[]>([]);
  if (state?.ok) return <div className="alert alert--success mt-24" role="status">{state.message}</div>;
  return (
    <form action={action} className="form mt-24 card card--pad" noValidate>
      <div>
        <h3 className="h4">Request a quotation</h3>
        <p className="small muted mt-8">This product is made to your specification, so we price it individually. Share your details and we&apos;ll send a quotation for the options selected above.</p>
      </div>
      <SpamGuard />
      <input type="hidden" name="productSlug" value={p.slug} />
      <input type="hidden" name="productName" value={p.name} />
      <input type="hidden" name="categoryName" value={p.categoryName} />
      <input type="hidden" name="selections" value={JSON.stringify(Object.fromEntries(labels.map((l) => [l.label, l.value])))} />
      <input type="hidden" name="quantity" value={qty} />
      <input type="hidden" name="_sel" value={JSON.stringify(sel)} />
      <div className="form-row">
        <div className="field"><label htmlFor="q-name">Name <span className="req">*</span></label><input id="q-name" name="name" className="input" required defaultValue={state?.data?.name ?? user?.name} aria-invalid={!!state?.fieldErrors?.name} /><FieldError state={state} name="name" /></div>
        <div className="field"><label htmlFor="q-business">Business name</label><input id="q-business" name="business" className="input" defaultValue={state?.data?.business} /></div>
      </div>
      <div className="form-row">
        <div className="field"><label htmlFor="q-email">Email <span className="req">*</span></label><input id="q-email" name="email" type="email" className="input" required defaultValue={state?.data?.email ?? user?.email} aria-invalid={!!state?.fieldErrors?.email} /><FieldError state={state} name="email" /></div>
        <div className="field"><label htmlFor="q-phone">Phone <span className="req">*</span></label><input id="q-phone" name="phone" type="tel" className="input" required defaultValue={state?.data?.phone ?? user?.phone ?? ""} aria-invalid={!!state?.fieldErrors?.phone} /><FieldError state={state} name="phone" /></div>
      </div>
      <div className="field"><label htmlFor="q-loc">Delivery city / pincode</label><input id="q-loc" name="deliveryLocation" className="input" defaultValue={state?.data?.deliveryLocation} /></div>
      <div className="field"><label htmlFor="q-msg">Anything else we should know?</label><textarea id="q-msg" name="message" className="textarea" style={{ minHeight: 80 }} defaultValue={state?.data?.message} placeholder="Exact dimensions, deadline, references…" /></div>
      <div className="field"><span className="label">Artwork or reference files (optional)</span><Uploader value={files} onChange={setFiles} purpose="enquiry" name="fileIds" maxSizeMb={uploads.maxSizeMb} allowed={[...uploads.allowed]} label="Attach files" /></div>
      <FormAlert state={state} />
      <div className="actions-row">
        <SubmitButton className="btn btn--primary btn--lg" pendingText="Sending…">Request Quote</SubmitButton>
        <a className="btn btn--wa btn--lg" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener"><WhatsAppIcon size={18} /> WhatsApp</a>
      </div>
    </form>
  );
}
