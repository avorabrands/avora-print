"use client";
import { useActionState } from "react";
import { trackOrder } from "@/app/actions/order";
import { FormAlert, SubmitButton, type FormState } from "./FormBits";

export function TrackForm({ order }: { order?: string }) {
  const [s, act] = useActionState(trackOrder, null as FormState);
  return (
    <form action={act} className="form" noValidate>
      <FormAlert state={s} />
      <div className="field"><label htmlFor="order">Order number</label><input id="order" name="order" className="input" placeholder="AVP-XXXXXX-XXXXXX" defaultValue={s?.data?.order ?? order} required autoCapitalize="characters" /></div>
      <div className="field"><label htmlFor="contact">Email or phone used for the order</label><input id="contact" name="contact" className="input" defaultValue={s?.data?.contact} required autoComplete="email" /></div>
      <SubmitButton className="btn btn--primary btn--lg btn--block" pendingText="Looking up…">Track order</SubmitButton>
    </form>
  );
}
