"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { applyCoupon, removeCartItem, removeCoupon, updateCartArtwork, updateCartQuantity } from "@/app/actions/cart";
import { Uploader, type Uploaded } from "./Uploader";
import { TrashIcon } from "./icons";

const inr = (n: number) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function CartLineControls({ id, quantity, min, step, max }: { id: number; quantity: number; min: number; step?: number; max?: number }) {
  const router = useRouter();
  const [q, setQ] = useState(String(quantity));
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const commit = (n: number) =>
    start(async () => {
      setErr("");
      const r = await updateCartQuantity(id, n);
      if (!r.ok) { setErr(r.error ?? "Couldn't update quantity."); setQ(String(quantity)); }
      router.refresh();
    });
  return (
    <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
      <label className="sr-only" htmlFor={`q-${id}`}>Quantity</label>
      <input id={`q-${id}`} className="input" style={{ width: 110, height: 38 }} type="number" inputMode="numeric" min={min} step={step ?? 1} max={max} value={q}
        onChange={(e) => setQ(e.target.value)} onBlur={() => Number(q) !== quantity && commit(Number(q))} onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()} disabled={pending} />
      <button type="button" className="btn btn--ghost btn--sm" disabled={pending} onClick={() => start(async () => { await removeCartItem(id); router.refresh(); })}>
        <TrashIcon size={16} /> Remove
      </button>
      {pending && <span className="spinner" aria-label="Updating" />}
      {err && <p className="err" role="alert" style={{ width: "100%" }}>{err}</p>}
    </div>
  );
}

export function CartArtwork({ id, mode, files, requires }: { id: number; mode: string; files: Uploaded[]; requires: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<Uploaded[]>(files);
  const [pending, start] = useTransition();
  const label = mode === "design-service" ? "Design by Avora team" : mode === "later" ? "Artwork to be uploaded after ordering" : files.length ? `${files.length} file${files.length > 1 ? "s" : ""} attached` : requires ? "No artwork attached" : "No artwork needed";
  const save = (v: Uploaded[], m: string) => start(async () => { await updateCartArtwork(id, v.map((f) => f.id), m as "upload"); router.refresh(); });
  return (
    <div className="small" style={{ marginTop: 8 }}>
      <span className="muted">Artwork:</span> {label}{" "}
      <button type="button" className="link" onClick={() => setOpen(!open)}>{open ? "Close" : "Change"}</button>
      {files.length > 0 && !open && <span className="muted"> · {files.map((f) => f.name).join(", ")}</span>}
      {open && (
        <div className="stack" style={{ marginTop: 10, gap: 10 }}>
          <Uploader value={value} onChange={(v) => { setValue(v); save(v, "upload"); }} maxFiles={5} />
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn btn--outline btn--sm" disabled={pending} onClick={() => save([], "later")}>I&apos;ll upload after ordering</button>
            <button type="button" className="btn btn--outline btn--sm" disabled={pending} onClick={() => save([], "design-service")}>Ask Avora to design it</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CouponBox({ applied, error }: { applied: { code: string; description: string | null } | null; error?: string }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState(error ?? "");
  const [pending, start] = useTransition();
  if (applied)
    return (
      <div className="row row--between small" style={{ padding: "10px 12px", background: "var(--accent-soft)", borderRadius: 10 }}>
        <span><strong>{applied.code}</strong> applied{applied.description ? ` — ${applied.description}` : ""}</span>
        <button type="button" className="link" disabled={pending} onClick={() => start(async () => { await removeCoupon(); router.refresh(); })}>Remove</button>
      </div>
    );
  return (
    <form className="stack" style={{ gap: 6 }} onSubmit={(e) => { e.preventDefault(); if (!code.trim()) return; start(async () => { const r = await applyCoupon(code); setMsg(r.ok ? "" : r.error ?? "Invalid code."); router.refresh(); }); }}>
      <label className="small" htmlFor="coupon" style={{ fontWeight: 600 }}>Coupon code</label>
      <div className="row" style={{ gap: 8 }}>
        <input id="coupon" className="input" style={{ height: 42 }} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Enter code" autoComplete="off" />
        <button className="btn btn--outline" disabled={pending || !code.trim()}>{pending ? "…" : "Apply"}</button>
      </div>
      {msg && <p className="err" role="alert">{msg}</p>}
    </form>
  );
}

export function Totals({ t, children }: { t: { subtotal: number; discount: number; tax: number; shipping: number; total: number; freeShippingGap: number | null; shippingMethod: { label: string } | null }; children?: React.ReactNode }) {
  return (
    <div className="price-box">
      <div className="price-row"><span>Subtotal</span><span>{inr(t.subtotal)}</span></div>
      {t.discount > 0 && <div className="price-row" style={{ color: "var(--success)" }}><span>Discount</span><span>−{inr(t.discount)}</span></div>}
      <div className="price-row"><span>GST</span><span>{inr(t.tax)}</span></div>
      <div className="price-row"><span>Delivery{t.shippingMethod ? ` (${t.shippingMethod.label})` : ""}</span><span>{t.shipping === 0 ? "Free" : inr(t.shipping)}</span></div>
      <div className="price-row price-row--total"><span>Total</span><span>{inr(t.total)}</span></div>
      {t.freeShippingGap !== null && t.freeShippingGap > 0 && <p className="small muted" style={{ marginTop: 8 }}>Add {inr(t.freeShippingGap)} more for free standard delivery.</p>}
      {children}
    </div>
  );
}

export const CartLink = Link;
