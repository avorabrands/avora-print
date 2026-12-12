"use client";
import { useActionState, useEffect, useRef } from "react";
import { FormAlert, SubmitButton, type FormState } from "../FormBits";

/** Generic admin form wrapper around a server action returning FormState. */
export function AdminForm({ action, children, submit = "Save", className = "form", resetOnSuccess = false }: { action: (s: FormState, fd: FormData) => Promise<FormState>; children: React.ReactNode; submit?: string; className?: string; resetOnSuccess?: boolean }) {
  const [state, act] = useActionState(action, null as FormState);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok && resetOnSuccess) ref.current?.reset(); }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={act} className={className}>
      <FormAlert state={state} />
      {children}
      <div><SubmitButton pendingText="Saving…">{submit}</SubmitButton></div>
    </form>
  );
}

export function ConfirmButton({ children, message = "Are you sure?", className = "btn btn--ghost btn--sm" }: { children: React.ReactNode; message?: string; className?: string }) {
  return <button className={className} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>{children}</button>;
}
