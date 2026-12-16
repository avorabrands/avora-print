"use client";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { FormAlert, SubmitButton, type FormState } from "../FormBits";

/** Generic admin form wrapper around a server action returning FormState. */
export function AdminForm({ action, children, submit = "Save", className = "form", resetOnSuccess = false }: { action: (s: FormState, fd: FormData) => Promise<FormState>; children: React.ReactNode; submit?: string; className?: string; resetOnSuccess?: boolean }) {
  const [state, act, pending] = useActionState(action, null as FormState);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok && resetOnSuccess) ref.current?.reset(); }, [state, resetOnSuccess]);
  // Submitted by hand rather than via <form action>: React resets an action form after it runs, which put
  // pre-filled fields (order status, tracking, settings) back to their old values and made saves look lost.
  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => act(fd));
      }}
    >
      <FormAlert state={state} />
      {children}
      <div><SubmitButton pendingText="Saving…" pending={pending}>{submit}</SubmitButton></div>
    </form>
  );
}

export function ConfirmButton({ children, message = "Are you sure?", className = "btn btn--ghost btn--sm" }: { children: React.ReactNode; message?: string; className?: string }) {
  return <button className={className} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>{children}</button>;
}
