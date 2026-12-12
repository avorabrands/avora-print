"use client";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import { FormAlert, SubmitButton, type FormState } from "./FormBits";
import { attachOrderArtwork, respondToProof, submitReview } from "@/app/actions/order";
import { retryPayment } from "@/app/actions/checkout";
import { Uploader, type Uploaded } from "./Uploader";

export function OrderArtworkUpload({ orderId, itemId }: { orderId: string; itemId: number }) {
  const router = useRouter();
  const [files, setFiles] = useState<Uploaded[]>([]);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="stack" style={{ gap: 8, marginTop: 10 }}>
      <Uploader value={files} onChange={setFiles} label="Upload artwork for this item" />
      {files.length > 0 && (
        <button type="button" className="btn btn--primary btn--sm" disabled={pending} onClick={() => start(async () => {
          const r = await attachOrderArtwork(orderId, itemId, files.map((f) => f.id));
          setMsg(r.ok ? "Artwork received. Our team will review it and share a proof." : r.error ?? "Upload failed.");
          if (r.ok) { setFiles([]); router.refresh(); }
        })}>{pending ? "Saving…" : "Submit artwork"}</button>
      )}
      {msg && <p className="small" role="status">{msg}</p>}
    </div>
  );
}

export function ProofResponse({ proofId }: { proofId: number }) {
  const router = useRouter();
  const [comment, setComment] = useState("");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const send = (approve: boolean) => start(async () => {
    setErr("");
    const r = await respondToProof(proofId, approve, comment);
    if (!r.ok) setErr(r.error ?? "Something went wrong."); else router.refresh();
  });
  return (
    <div className="stack" style={{ gap: 8, marginTop: 10 }}>
      <label className="small" htmlFor={`pc-${proofId}`} style={{ fontWeight: 600 }}>Comments (required if requesting changes)</label>
      <textarea id={`pc-${proofId}`} className="textarea" style={{ minHeight: 80 }} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} />
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn btn--primary btn--sm" disabled={pending} onClick={() => send(true)}>Approve proof for printing</button>
        <button type="button" className="btn btn--outline btn--sm" disabled={pending} onClick={() => send(false)}>Request changes</button>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  );
}

export function PayNow({ orderNumber, email, mode }: { orderNumber: string; email: string; mode: string }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  if (mode !== "razorpay") return null;
  const pay = () => start(async () => {
    const r = await retryPayment(orderNumber, email);
    if (!r.ok) return setMsg(r.error);
    if (r.mode !== "razorpay" || !window.Razorpay) return setMsg("Payment window couldn't load. Please refresh and try again.");
    const rz = new window.Razorpay({
      key: r.razorpay.key, order_id: r.razorpay.orderId, amount: r.razorpay.amount, currency: "INR", name: "Avora Print", description: `Order ${orderNumber}`,
      prefill: { name: r.razorpay.name, email: r.razorpay.email, contact: r.razorpay.contact }, theme: { color: "#0B68AB" },
      handler: async (resp: Record<string, string>) => {
        setMsg("Confirming your payment…");
        await fetch("/api/payments/razorpay/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ orderNumber, ...resp }) });
        router.refresh();
      },
    });
    rz.open();
  });
  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <button type="button" className="btn btn--primary" disabled={pending} onClick={pay}>{pending ? "Starting payment…" : "Complete payment"}</button>
      {msg && <p className="small" role="status">{msg}</p>}
    </>
  );
}


export function ReviewForm({ orderId, itemId }: { orderId: string; itemId: number }) {
  const [s, act] = useActionState(submitReview.bind(null, orderId, itemId), null as FormState);
  if (s?.ok) return <p className="small alert alert--success">{s.message}</p>;
  return (
    <details style={{ marginTop: 10 }}>
      <summary className="link small" style={{ cursor: "pointer" }}>Write a review</summary>
      <form action={act} className="stack" style={{ gap: 8, marginTop: 8 }}>
        <FormAlert state={s} />
        <div className="row small" style={{ gap: 10 }} role="radiogroup" aria-label="Rating">{[5, 4, 3, 2, 1].map((r) => <label key={r} className="radio-pill"><input type="radio" name="rating" value={r} defaultChecked={r === 5} /> {r}★</label>)}</div>
        <input name="title" className="input" placeholder="Headline (optional)" maxLength={120} aria-label="Review headline" />
        <textarea name="body" className="textarea" style={{ minHeight: 80 }} placeholder="How was the print quality, finish and delivery?" aria-label="Review" />
        <SubmitButton className="btn btn--outline btn--sm" pendingText="Sending…">Submit review</SubmitButton>
      </form>
    </details>
  );
}
