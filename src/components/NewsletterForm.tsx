"use client";
import { useActionState } from "react";
import { subscribeNewsletter } from "@/app/actions/forms";
import { SpamGuard, SubmitButton, type FormState } from "./FormBits";

export function NewsletterForm() {
  const [state, action] = useActionState<FormState, FormData>(subscribeNewsletter, null);
  if (state?.ok) return <p className="alert alert--success" role="status">{state.message}</p>;
  return (
    <form action={action} noValidate>
      <SpamGuard />
      <label htmlFor="nl-email" className="sr-only">Email address</label>
      <input id="nl-email" name="email" type="email" required className="input" placeholder="you@company.com" aria-invalid={!!state?.error} style={{ flex: 1 }} />
      <SubmitButton pendingText="Subscribing…">Subscribe</SubmitButton>
      {state?.error && <p className="err" role="alert" style={{ flexBasis: "100%" }}>{state.error}</p>}
    </form>
  );
}
