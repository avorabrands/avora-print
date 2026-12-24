"use client";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { placeOrder, quoteCheckout, type CheckoutPayload, type PlaceOrderResult } from "@/app/actions/checkout";
import { INDIAN_STATES } from "@/data/states";
import { Totals } from "./CartClient";
import { ShieldIcon } from "./icons";

type Addr = { name: string; phone: string; line1: string; line2?: string; landmark?: string; city: string; state: string; pincode: string };
type Method = { id: string; label: string; description: string; fee: number; freeAbove: number | null };
type Line = { id: number; name: string; quantity: number; subtotal: number; image: string | null; optionLabels: { label: string; value: string }[]; error?: string; artworkMode: string; artworkCount: number };
type TotalsT = Parameters<typeof Totals>[0]["t"];
type Mode = "razorpay" | "dev" | "payment-link";

declare global {
  interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void } }
}

const blank: Addr = { name: "", phone: "", line1: "", line2: "", landmark: "", city: "", state: "Karnataka", pincode: "" };
const STEPS = ["Details", "Address", "Delivery", "Review & pay"];

export function CheckoutClient({ user, saved, methods, initial, mode }: {
  user: { name: string; email: string; phone: string; company: string; gstin: string } | null;
  saved: { id: number; label: string; data: Addr }[];
  methods: Method[];
  initial: { lines: Line[]; totals: TotalsT };
  mode: Mode;
}) {
  const router = useRouter();
  const checkoutKey = useMemo(() => crypto.randomUUID(), []);
  const [step, setStep] = useState(0);
  const [customer, setCustomer] = useState({ name: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "", company: user?.company ?? "", gstin: user?.gstin ?? "" });
  const [addrChoice, setAddrChoice] = useState<number | "new">(saved[0]?.id ?? "new");
  const [address, setAddress] = useState<Addr>(saved[0]?.data ?? { ...blank, name: user?.name ?? "", phone: user?.phone ?? "" });
  const [billingSame, setBillingSame] = useState(true);
  const [billing, setBilling] = useState<Addr>(blank);
  const [saveAddress, setSaveAddress] = useState(!!user && saved.length === 0);
  const [methodId, setMethodId] = useState(methods[0]?.id ?? "");
  const [notes, setNotes] = useState("");
  const [data, setData] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [pending, start] = useTransition();
  const [paying, setPaying] = useState<null | Extract<PlaceOrderResult, { ok: true }>>(null);
  const [payMsg, setPayMsg] = useState("");

  const req = (v: string) => v.trim().length > 0;
  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (customer.name.trim().length < 2) e["customer.name"] = "Enter your name.";
      if (!/^\S+@\S+\.\S+$/.test(customer.email)) e["customer.email"] = "Enter a valid email.";
      if (!/^[+]?[\d\s-]{10,15}$/.test(customer.phone)) e["customer.phone"] = "Enter a valid phone number.";
      if (customer.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(customer.gstin.toUpperCase())) e["customer.gstin"] = "Enter a valid 15-character GSTIN.";
    }
    if (s === 1) {
      const check = (a: Addr, p: string) => {
        if (!req(a.name)) e[`${p}.name`] = "Enter the recipient's name.";
        if (!/^[+]?[\d\s-]{10,15}$/.test(a.phone)) e[`${p}.phone`] = "Enter a valid phone number.";
        if (a.line1.trim().length < 5) e[`${p}.line1`] = "Enter house / building and street.";
        if (!req(a.city)) e[`${p}.city`] = "Enter city.";
        if (!req(a.state)) e[`${p}.state`] = "Choose state.";
        if (!/^[1-9]\d{5}$/.test(a.pincode)) e[`${p}.pincode`] = "Enter a valid 6-digit pincode.";
      };
      check(address, "address");
      if (!billingSame) check(billing, "billing");
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  const next = () => {
    if (!validate(step)) return;
    // Guests: prefill the recipient from the contact details they just entered.
    if (step === 0 && addrChoice === "new") setAddress((a) => ({ ...a, name: a.name || customer.name, phone: a.phone || customer.phone }));
    setStep(step + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const chooseMethod = (id: string) => {
    setMethodId(id);
    start(async () => setData(await quoteCheckout(id)));
  };

  const goToOrder = (n: string) => router.push(`/order/${n}`);

  const openRazorpay = (r: Extract<PlaceOrderResult, { mode: "razorpay" }>) => {
    if (!window.Razorpay) { setPayMsg("Payment window couldn't load. Check your connection and try again."); return; }
    const rz = new window.Razorpay({
      key: r.razorpay.key, order_id: r.razorpay.orderId, amount: r.razorpay.amount, currency: "INR",
      name: "Avora Print", description: `Order ${r.orderNumber}`,
      prefill: { name: r.razorpay.name, email: r.razorpay.email, contact: r.razorpay.contact },
      theme: { color: "#2563EB" },
      handler: async (resp: Record<string, string>) => {
        setPayMsg("Confirming your payment…");
        const res = await fetch("/api/payments/razorpay/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ orderNumber: r.orderNumber, ...resp }) });
        const body = await res.json().catch(() => ({}));
        if (res.ok && body.ok) goToOrder(r.orderNumber);
        else if (res.status === 202) goToOrder(r.orderNumber);
        else setPayMsg(body.error ?? "We couldn't verify the payment. If money was deducted, it will be confirmed automatically or refunded.");
      },
      modal: { ondismiss: () => setPayMsg("Payment was not completed. You can try again. Your order is saved.") },
    });
    rz.on("payment.failed", () => setPayMsg("The payment failed. Please try again or use a different method."));
    rz.open();
  };

  const submit = () => {
    setFormError(""); setPayMsg("");
    start(async () => {
      const payload: CheckoutPayload = {
        checkoutKey, customer: { ...customer, gstin: customer.gstin.toUpperCase() }, address, billingSame, billing: billingSame ? undefined : billing,
        shippingMethodId: methodId, notes: notes || undefined, saveAddress: addrChoice === "new" && saveAddress,
      };
      const r = await placeOrder(payload);
      if (!r.ok) {
        setFormError(r.error);
        if (!r.fieldErrors) setData(await quoteCheckout(methodId));
        if (r.fieldErrors) { setErrors(r.fieldErrors); const k = Object.keys(r.fieldErrors)[0] ?? ""; setStep(k.startsWith("customer") ? 0 : k.startsWith("address") || k.startsWith("billing") ? 1 : step); }
        return;
      }
      setPaying(r);
      if (r.mode === "razorpay") openRazorpay(r);
      else if (r.mode === "payment-link") goToOrder(r.orderNumber);
    });
  };

  const simulate = async () => {
    if (!paying) return;
    setPayMsg("Simulating payment (development only)…");
    const res = await fetch("/api/payments/dev", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ orderNumber: paying.orderNumber }) });
    if (res.ok) goToOrder(paying.orderNumber); else setPayMsg("Simulation is disabled.");
  };

  const F = ({ label, k, v, set, type = "text", auto, opt, ph }: { label: string; k: string; v: string; set: (s: string) => void; type?: string; auto?: string; opt?: boolean; ph?: string }) => (
    <div className="field">
      <label htmlFor={k}>{label}{!opt && <span className="req"> *</span>}</label>
      <input id={k} className="input" type={type} value={v} autoComplete={auto} placeholder={ph} onChange={(e) => set(e.target.value)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined} />
      {errors[k] && <p className="err" id={`${k}-err`}>{errors[k]}</p>}
    </div>
  );
  const AddrForm = ({ a, set, p }: { a: Addr; set: (a: Addr) => void; p: string }) => (
    <div className="form">
      <div className="form-row">
        {F({ label: "Full name", k: `${p}.name`, v: a.name, set: (v) => set({ ...a, name: v }), auto: "name" })}
        {F({ label: "Phone", k: `${p}.phone`, v: a.phone, set: (v) => set({ ...a, phone: v }), type: "tel", auto: "tel" })}
      </div>
      {F({ label: "House / building, street", k: `${p}.line1`, v: a.line1, set: (v) => set({ ...a, line1: v }), auto: "address-line1" })}
      <div className="form-row">
        {F({ label: "Area / locality", k: `${p}.line2`, v: a.line2 ?? "", set: (v) => set({ ...a, line2: v }), auto: "address-line2", opt: true })}
        {F({ label: "Landmark", k: `${p}.landmark`, v: a.landmark ?? "", set: (v) => set({ ...a, landmark: v }), opt: true })}
      </div>
      <div className="form-row form-row--3">
        {F({ label: "City", k: `${p}.city`, v: a.city, set: (v) => set({ ...a, city: v }), auto: "address-level2" })}
        <div className="field">
          <label htmlFor={`${p}.state`}>State<span className="req"> *</span></label>
          <select id={`${p}.state`} value={a.state} onChange={(e) => set({ ...a, state: e.target.value })} autoComplete="address-level1">
            {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        {F({ label: "Pincode", k: `${p}.pincode`, v: a.pincode, set: (v) => set({ ...a, pincode: v.replace(/\D/g, "").slice(0, 6) }), auto: "postal-code" })}
      </div>
    </div>
  );

  const t = data.totals;
  return (
    <>
      {mode === "razorpay" && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />}
      <ol className="steps-nav" aria-label="Checkout steps">
        {STEPS.map((s, i) => (
          <li key={s} data-state={i === step ? "active" : i < step ? "done" : "todo"} aria-current={i === step ? "step" : undefined}>
            <span>{i < step ? "✓" : i + 1}</span>
            {i < step ? <button type="button" className="link" onClick={() => setStep(i)}>{s}</button> : s}
          </li>
        ))}
      </ol>
      <div className="cart-layout" style={{ paddingTop: 0 }}>
        <section className="card card--pad">
          {step === 0 && (
            <div className="form">
              <h2 className="h4">Your details</h2>
              {!user && <p className="small muted">Have an account? <Link className="link" href="/login?next=/checkout">Log in</Link> to use saved addresses and see this order in your account.</p>}
              <div className="form-row">
                {F({ label: "Full name", k: "customer.name", v: customer.name, set: (v) => setCustomer({ ...customer, name: v }), auto: "name" })}
                {F({ label: "Mobile number", k: "customer.phone", v: customer.phone, set: (v) => setCustomer({ ...customer, phone: v }), type: "tel", auto: "tel", ph: "+91" })}
              </div>
              {F({ label: "Email", k: "customer.email", v: customer.email, set: (v) => setCustomer({ ...customer, email: v }), type: "email", auto: "email" })}
              <div className="form-row">
                {F({ label: "Company name", k: "customer.company", v: customer.company, set: (v) => setCustomer({ ...customer, company: v }), auto: "organization", opt: true })}
                {F({ label: "GSTIN (for business invoice)", k: "customer.gstin", v: customer.gstin, set: (v) => setCustomer({ ...customer, gstin: v.toUpperCase().slice(0, 15) }), opt: true })}
              </div>
              <button type="button" className="btn btn--primary btn--lg" onClick={next}>Continue to address</button>
            </div>
          )}
          {step === 1 && (
            <div className="stack">
              <h2 className="h4">Delivery address</h2>
              {saved.length > 0 && (
                <div className="grid grid--2" role="radiogroup" aria-label="Saved addresses">
                  {saved.map((s) => (
                    <label key={s.id} className="choice-card">
                      <input type="radio" name="addr" checked={addrChoice === s.id} onChange={() => { setAddrChoice(s.id); setAddress(s.data); }} />
                      <span className="small"><strong>{s.label}</strong><br />{s.data.name}, {s.data.line1}{s.data.line2 ? `, ${s.data.line2}` : ""}, {s.data.city} {s.data.pincode}<br />{s.data.phone}</span>
                    </label>
                  ))}
                  <label className="choice-card">
                    <input type="radio" name="addr" checked={addrChoice === "new"} onChange={() => { setAddrChoice("new"); setAddress({ ...blank, name: customer.name, phone: customer.phone }); }} />
                    <span className="small"><strong>Use a new address</strong></span>
                  </label>
                </div>
              )}
              {(addrChoice === "new" || errors["address.line1"] || errors["address.pincode"]) && AddrForm({ a: address, set: setAddress, p: "address" })}
              {user && addrChoice === "new" && <label className="checkbox"><input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} /> Save this address to my account</label>}
              <label className="checkbox"><input type="checkbox" checked={billingSame} onChange={(e) => setBillingSame(e.target.checked)} /> Billing address is the same as delivery</label>
              {!billingSame && (<><h3 className="h4">Billing address</h3>{AddrForm({ a: billing, set: setBilling, p: "billing" })}</>)}
              <div className="row" style={{ gap: 10 }}>
                <button type="button" className="btn btn--ghost" onClick={() => setStep(0)}>Back</button>
                <button type="button" className="btn btn--primary btn--lg" onClick={next}>Continue to delivery</button>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="stack">
              <h2 className="h4">Delivery method</h2>
              <div className="stack" role="radiogroup" aria-label="Delivery method" style={{ gap: 10 }}>
                {methods.map((m) => (
                  <label key={m.id} className="choice-card">
                    <input type="radio" name="method" checked={methodId === m.id} onChange={() => chooseMethod(m.id)} />
                    <span style={{ flex: 1 }}>
                      <span className="row row--between"><strong>{m.label}</strong><strong>{m.fee === 0 ? "Free" : `₹${m.fee}`}</strong></span>
                      <span className="small muted">{m.description}{m.freeAbove ? ` · Free above ₹${m.freeAbove.toLocaleString("en-IN")}` : ""}</span>
                    </span>
                  </label>
                ))}
              </div>
              <p className="small muted">Dispatch happens after your artwork is approved. Delivery times depend on the product, quantity and courier serviceability at your pincode.</p>
              <div className="field">
                <label htmlFor="notes">Order notes <span className="muted">(optional)</span></label>
                <textarea id="notes" className="textarea" value={notes} maxLength={1000} onChange={(e) => setNotes(e.target.value)} placeholder="Delivery instructions, deadlines, anything we should know." />
              </div>
              <div className="row" style={{ gap: 10 }}>
                <button type="button" className="btn btn--ghost" onClick={() => setStep(1)}>Back</button>
                <button type="button" className="btn btn--primary btn--lg" onClick={next} disabled={pending}>Review order</button>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="stack">
              <h2 className="h4">Review &amp; pay</h2>
              <div className="grid grid--2 small">
                <div><div className="muted">Contact</div>{customer.name}<br />{customer.email}<br />{customer.phone}{customer.company && <><br />{customer.company}</>}{customer.gstin && <><br />GSTIN {customer.gstin}</>}</div>
                <div><div className="muted">Deliver to</div>{address.name}, {address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />{address.city}, {address.state} {address.pincode}<br />{address.phone}</div>
              </div>
              <div className="small"><span className="muted">Delivery:</span> {methods.find((m) => m.id === methodId)?.label}</div>
              {data.lines.some((l) => l.artworkMode === "later" || (l.artworkMode === "upload" && l.artworkCount === 0)) && (
                <div className="alert alert--info small">Some items have no artwork yet. After ordering you can upload files from your order page; production starts once artwork is approved.</div>
              )}
              {formError && <div className="alert alert--error" role="alert">{formError}</div>}
              {payMsg && <div className="alert alert--info" role="status">{payMsg}</div>}
              {!paying || paying.mode === "razorpay" ? (
                <button type="button" className="btn btn--primary btn--lg btn--block" disabled={pending} onClick={() => (paying?.mode === "razorpay" ? openRazorpay(paying) : submit())}>
                  {pending ? <><span className="spinner" /> Placing order…</> : paying ? `Retry payment` : mode === "payment-link" ? `Place order · ₹${t.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : `Pay ₹${t.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
                </button>
              ) : null}
              {paying?.mode === "dev" && (
                <div className="alert alert--warn">
                  <strong>Development mode: no payment gateway configured.</strong>
                  <p className="small">Order {paying.orderNumber} was created. Use the button below to simulate a successful payment. This is disabled in production.</p>
                  <button type="button" className="btn btn--dark btn--sm" style={{ marginTop: 8 }} onClick={simulate}>Simulate successful payment</button>
                </div>
              )}
              {mode === "payment-link" && !paying && <p className="small muted">Online payment isn&apos;t enabled yet. We&apos;ll confirm your order and send a secure payment link by email/WhatsApp.</p>}
              <p className="small muted row" style={{ gap: 8 }}><ShieldIcon size={18} /> Card, UPI and netbanking payments are handled by Razorpay. Avora never stores card details.</p>
              <p className="small muted">By placing this order you agree to our <Link className="link" href="/terms">Terms</Link> and <Link className="link" href="/return-policy">Return &amp; Replacement Policy</Link>.</p>
              {!paying && <button type="button" className="btn btn--ghost" onClick={() => setStep(2)}>Back</button>}
            </div>
          )}
        </section>
        <aside className="summary card card--pad stack" aria-label="Order summary">
          <h2 className="h4">Order summary</h2>
          <ul style={{ listStyle: "none", display: "grid", gap: 12 }}>
            {data.lines.map((l) => (
              <li key={l.id} className="row" style={{ gap: 12, alignItems: "flex-start" }}>
                {l.image && <Image src={l.image} alt="" width={56} height={56} style={{ borderRadius: 8, objectFit: "cover" }} />}
                <div className="small" style={{ flex: 1 }}><strong>{l.name}</strong><div className="muted">Qty {l.quantity.toLocaleString("en-IN")}</div></div>
                <div className="small nowrap">₹{l.subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</div>
              </li>
            ))}
          </ul>
          <Totals t={t} />
          <Link className="link small" href="/cart">Edit cart</Link>
        </aside>
      </div>
    </>
  );
}
