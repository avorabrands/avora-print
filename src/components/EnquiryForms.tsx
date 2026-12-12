"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { submitBulk, submitContact, submitDesign } from "@/app/actions/forms";
import { FieldError, FormAlert, SpamGuard, SubmitButton, type FormState } from "./FormBits";
import { Uploader, type Uploaded } from "./Uploader";

function Field({ s, name, label, type = "text", req = true, def, auto, placeholder, as }: { s: FormState; name: string; label: string; type?: string; req?: boolean; def?: string; auto?: string; placeholder?: string; as?: "textarea" }) {
  const v = s?.data?.[name] ?? def;
  const common = { id: name, name, defaultValue: v, placeholder, "aria-invalid": !!s?.fieldErrors?.[name], "aria-describedby": s?.fieldErrors?.[name] ? `${name}-err` : undefined };
  return (
    <div className="field">
      <label htmlFor={name}>{label}{req ? <span className="req"> *</span> : <span className="muted"> (optional)</span>}</label>
      {as === "textarea" ? <textarea className="textarea" {...common} /> : <input className="input" type={type} autoComplete={auto} {...common} />}
      <FieldError state={s} name={name} />
    </div>
  );
}

function Success({ s, again }: { s: FormState; again: () => void }) {
  return (
    <div className="alert alert--success stack" role="status" style={{ gap: 10 }}>
      <strong>{s?.message}</strong>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}><Link className="btn btn--outline btn--sm" href="/products">Browse products</Link><button type="button" className="btn btn--ghost btn--sm" onClick={again}>Send another request</button></div>
    </div>
  );
}

export function BulkForm({ categories, product, category, kind = "bulk", source }: { categories: string[]; product?: string; category?: string; kind?: "bulk" | "corporate"; source?: string }) {
  const [key, setKey] = useState(0);
  return <BulkFormInner key={key} reset={() => setKey(key + 1)} categories={categories} product={product} category={category} kind={kind} source={source} />;
}
function BulkFormInner({ categories, product, category, kind, source, reset }: { categories: string[]; product?: string; category?: string; kind: string; source?: string; reset: () => void }) {
  const [s, act] = useActionState(submitBulk, null as FormState);
  const [files, setFiles] = useState<Uploaded[]>([]);
  if (s?.ok) return <Success s={s} again={reset} />;
  return (
    <form action={act} className="form" noValidate>
      <FormAlert state={s} />
      <SpamGuard />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="source" value={source ?? (kind === "corporate" ? "corporate-gifting" : "bulk-orders")} />
      {product && <input type="hidden" name="product" value={product} />}
      {files.map((f) => <input key={f.id} type="hidden" name="fileIds" value={f.id} />)}
      <div className="form-row"><Field s={s} name="name" label="Your name" auto="name" /><Field s={s} name="business" label="Business / organisation" auto="organization" /></div>
      <div className="form-row"><Field s={s} name="phone" label="Phone / WhatsApp" type="tel" auto="tel" /><Field s={s} name="email" label="Email" type="email" auto="email" /></div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="category">Product category<span className="req"> *</span></label>
          <select id="category" name="category" defaultValue={s?.data?.category ?? category ?? ""}>
            <option value="" disabled>Choose a category</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
            <option>Multiple categories / not sure</option>
          </select>
          <FieldError state={s} name="category" />
        </div>
        <Field s={s} name="quantity" label="Estimated quantity" placeholder="e.g. 500 pieces" />
      </div>
      {product && <p className="small muted">Product: <strong>{product}</strong></p>}
      <Field s={s} name="requirements" label="Customisation requirements" req={false} as="textarea" placeholder="Sizes, materials, colours, branding positions, packing…" />
      <div className="form-row"><Field s={s} name="deliveryLocation" label="Delivery location" placeholder="City or pincode" /><Field s={s} name="requiredBy" label="Required by" type="date" req={false} /></div>
      <div className="field"><span className="label">Logo / artwork / reference files <span className="muted">(optional)</span></span><Uploader value={files} onChange={setFiles} purpose="enquiry" label="Upload logo or reference files" /></div>
      <Field s={s} name="message" label="Anything else?" req={false} as="textarea" />
      <SubmitButton className="btn btn--primary btn--lg" pendingText="Sending request…">Request a quotation</SubmitButton>
      <p className="small muted">We reply during working hours. Your details are used only to respond to this request.</p>
    </form>
  );
}

export function DesignForm({ product }: { product?: string }) {
  const [key, setKey] = useState(0);
  return <DesignInner key={key} product={product} reset={() => setKey(key + 1)} />;
}
function DesignInner({ product, reset }: { product?: string; reset: () => void }) {
  const [s, act] = useActionState(submitDesign, null as FormState);
  const [files, setFiles] = useState<Uploaded[]>([]);
  if (s?.ok) return <Success s={s} again={reset} />;
  return (
    <form action={act} className="form" noValidate>
      <FormAlert state={s} />
      <SpamGuard />
      {files.map((f) => <input key={f.id} type="hidden" name="fileIds" value={f.id} />)}
      <div className="form-row"><Field s={s} name="name" label="Your name" auto="name" /><Field s={s} name="business" label="Business name" req={false} auto="organization" /></div>
      <div className="form-row"><Field s={s} name="phone" label="Phone / WhatsApp" type="tel" auto="tel" /><Field s={s} name="email" label="Email" type="email" auto="email" /></div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="service">What do you need?<span className="req"> *</span></label>
          <select id="service" name="service" defaultValue={s?.data?.service ?? ""}>
            <option value="" disabled>Choose a service</option>
            <option>New design from scratch</option><option>Adapt my existing logo / brand</option><option>Fix my file for print</option><option>Packaging / label design</option><option>Not sure — please advise</option>
          </select>
          <FieldError state={s} name="service" />
        </div>
        <Field s={s} name="product" label="Product" def={product} placeholder="e.g. Business cards, product box" />
      </div>
      <Field s={s} name="brief" label="Brief" as="textarea" placeholder="Text to include, colours, style references, sizes and anything else we should know." />
      <Field s={s} name="deadline" label="Needed by" type="date" req={false} />
      <div className="field"><span className="label">Logo & references <span className="muted">(optional)</span></span><Uploader value={files} onChange={setFiles} purpose="reference" label="Upload logo or references" /></div>
      <SubmitButton className="btn btn--primary btn--lg" pendingText="Sending…">Send design request</SubmitButton>
    </form>
  );
}

export function ContactForm({ subject, order }: { subject?: string; order?: string }) {
  const [key, setKey] = useState(0);
  return <ContactInner key={key} subject={subject} order={order} reset={() => setKey(key + 1)} />;
}
function ContactInner({ subject, order, reset }: { subject?: string; order?: string; reset: () => void }) {
  const [s, act] = useActionState(submitContact, null as FormState);
  if (s?.ok) return <Success s={s} again={reset} />;
  return (
    <form action={act} className="form" noValidate>
      <FormAlert state={s} />
      <SpamGuard />
      <div className="form-row"><Field s={s} name="name" label="Name" auto="name" /><Field s={s} name="phone" label="Phone" type="tel" auto="tel" /></div>
      <Field s={s} name="email" label="Email" type="email" auto="email" />
      <div className="form-row">
        <div className="field">
          <label htmlFor="subject">Topic<span className="req"> *</span></label>
          <select id="subject" name="subject" defaultValue={s?.data?.subject ?? subject ?? ""}>
            <option value="" disabled>Choose a topic</option>
            <option>Product question</option><option>Order support</option><option>Artwork support</option><option>Delivery support</option><option>Replacement request</option><option>Partnership</option><option>Other</option>
          </select>
          <FieldError state={s} name="subject" />
        </div>
        <Field s={s} name="orderNumber" label="Order number" req={false} def={order} />
      </div>
      <Field s={s} name="message" label="Message" as="textarea" />
      <SubmitButton className="btn btn--primary btn--lg" pendingText="Sending…">Send message</SubmitButton>
    </form>
  );
}
