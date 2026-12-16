"use client";
import { useActionState, useState, useTransition } from "react";
import { changePassword, updateProfile } from "@/app/actions/auth";
import { deleteAddress, saveAddress, setDefaultAddress } from "@/app/actions/account";
import { INDIAN_STATES } from "@/data/states";
import { FieldError, FormAlert, SubmitButton, type FormState } from "./FormBits";
import { PasswordInput } from "@/components/PasswordInput";

export function ProfileForms({ user }: { user: { name: string; email: string; phone: string; company: string; gstin: string; marketing: boolean } }) {
  const [s, act] = useActionState(updateProfile, null as FormState);
  const [p, actP] = useActionState(changePassword, null as FormState);
  return (
    <div className="grid grid--2" style={{ alignItems: "start" }}>
      <form action={act} className="form card card--pad">
        <h2 className="h4">Profile</h2>
        <FormAlert state={s} />
        <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" className="input" defaultValue={user.name} /><FieldError state={s} name="name" /></div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" value={user.email} disabled /><p className="hint">Contact us to change your login email.</p></div>
        <div className="field"><label htmlFor="phone">Mobile</label><input id="phone" name="phone" className="input" defaultValue={user.phone} /><FieldError state={s} name="phone" /></div>
        <div className="field"><label htmlFor="company">Company</label><input id="company" name="company" className="input" defaultValue={user.company} /></div>
        <div className="field"><label htmlFor="gstin">GSTIN</label><input id="gstin" name="gstin" className="input" defaultValue={user.gstin} maxLength={15} /><FieldError state={s} name="gstin" /></div>
        <label className="checkbox small"><input type="checkbox" name="marketing" defaultChecked={user.marketing} /> Email me about new products and offers</label>
        <SubmitButton pendingText="Saving…">Save profile</SubmitButton>
      </form>
      <form action={actP} className="form card card--pad">
        <h2 className="h4">Change password</h2>
        <FormAlert state={p} />
        <div className="field"><label htmlFor="current">Current password</label><PasswordInput id="current" name="current" className="input" autoComplete="current-password" /><FieldError state={p} name="current" /></div>
        <div className="field"><label htmlFor="password">New password</label><PasswordInput id="password" name="password" className="input" autoComplete="new-password" /><FieldError state={p} name="password" /></div>
        <SubmitButton pendingText="Updating…">Update password</SubmitButton>
      </form>
    </div>
  );
}

type A = { id: number; label: string; isDefault: boolean; data: { name: string; phone: string; line1: string; line2?: string; landmark?: string; city: string; state: string; pincode: string } };

function AddressForm({ a, onDone }: { a?: A; onDone: () => void }) {
  const [s, act] = useActionState(async (prev: FormState, fd: FormData) => { const r = await saveAddress(prev, fd); if (r?.ok) onDone(); return r; }, null as FormState);
  const d = s?.data ?? (a ? { label: a.label, ...a.data } : {}) as Record<string, string>;
  return (
    <form action={act} className="form card card--pad">
      <FormAlert state={s} />
      <input type="hidden" name="id" value={a?.id ?? ""} />
      <div className="form-row">
        <div className="field"><label htmlFor="label">Label</label><input id="label" name="label" className="input" defaultValue={d.label ?? "Office"} /></div>
        <div className="field"><label htmlFor="aname">Recipient name</label><input id="aname" name="name" className="input" defaultValue={d.name} /><FieldError state={s} name="name" /></div>
      </div>
      <div className="field"><label htmlFor="aphone">Phone</label><input id="aphone" name="phone" className="input" defaultValue={d.phone} /><FieldError state={s} name="phone" /></div>
      <div className="field"><label htmlFor="line1">House / building, street</label><input id="line1" name="line1" className="input" defaultValue={d.line1} /><FieldError state={s} name="line1" /></div>
      <div className="form-row">
        <div className="field"><label htmlFor="line2">Area / locality</label><input id="line2" name="line2" className="input" defaultValue={d.line2} /></div>
        <div className="field"><label htmlFor="landmark">Landmark</label><input id="landmark" name="landmark" className="input" defaultValue={d.landmark} /></div>
      </div>
      <div className="form-row form-row--3">
        <div className="field"><label htmlFor="city">City</label><input id="city" name="city" className="input" defaultValue={d.city} /><FieldError state={s} name="city" /></div>
        <div className="field"><label htmlFor="state">State</label><select id="state" name="state" defaultValue={d.state ?? "Karnataka"}>{INDIAN_STATES.map((x) => <option key={x}>{x}</option>)}</select></div>
        <div className="field"><label htmlFor="pincode">Pincode</label><input id="pincode" name="pincode" className="input" inputMode="numeric" maxLength={6} defaultValue={d.pincode} /><FieldError state={s} name="pincode" /></div>
      </div>
      <label className="checkbox small"><input type="checkbox" name="isDefault" defaultChecked={a?.isDefault} /> Make this my default address</label>
      <div className="row" style={{ gap: 8 }}><SubmitButton pendingText="Saving…">Save address</SubmitButton><button type="button" className="btn btn--ghost" onClick={onDone}>Cancel</button></div>
    </form>
  );
}

export function AddressBook({ items }: { items: A[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(items.length ? null : "new");
  const [pending, start] = useTransition();
  return (
    <div className="stack">
      {editing === "new" ? <AddressForm onDone={() => setEditing(null)} /> : <div><button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing("new")}>Add address</button></div>}
      <div className="grid grid--2">
        {items.map((a) => editing === a.id ? <AddressForm key={a.id} a={a} onDone={() => setEditing(null)} /> : (
          <div key={a.id} className="card card--pad small stack" style={{ gap: 6 }}>
            <div className="row row--between"><strong>{a.label}</strong>{a.isDefault && <span className="tag tag--soft">Default</span>}</div>
            <div>{a.data.name} · {a.data.phone}<br />{a.data.line1}{a.data.line2 ? `, ${a.data.line2}` : ""}<br />{a.data.city}, {a.data.state} {a.data.pincode}</div>
            <div className="row" style={{ gap: 12 }}>
              <button type="button" className="link" onClick={() => setEditing(a.id)}>Edit</button>
              {!a.isDefault && <button type="button" className="link" disabled={pending} onClick={() => start(() => setDefaultAddress(a.id))}>Set default</button>}
              <button type="button" className="link" style={{ color: "var(--danger)" }} disabled={pending} onClick={() => confirm("Delete this address?") && start(() => deleteAddress(a.id))}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
