"use client";
import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

/** Honeypot + timing fields used by server-side spam checks. */
export function SpamGuard() {
  const ts = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ts.current) ts.current.value = String(Date.now()); }, []);
  return (
    <>
      <div className="hp" aria-hidden="true">
        <label>Leave this empty<input name="company_website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <input type="hidden" name="_ts" ref={ts} defaultValue="" />
    </>
  );
}

export function SubmitButton({ children, pendingText = "Please wait…", className = "btn btn--primary", disabled, pending: pendingProp }: { children: React.ReactNode; pendingText?: string; className?: string; disabled?: boolean; pending?: boolean }) {
  const status = useFormStatus();
  const pending = pendingProp ?? status.pending;
  return (
    <button className={className} disabled={pending || disabled} aria-busy={pending}>
      {pending ? (<><span className="spinner" aria-hidden /> {pendingText}</>) : children}
    </button>
  );
}

export type FormState = { ok?: boolean; error?: string; message?: string; fieldErrors?: Record<string, string>; data?: Record<string, string> } | null;

export function FieldError({ state, name }: { state: FormState; name: string }) {
  const e = state?.fieldErrors?.[name];
  return e ? <p className="err" id={`${name}-err`}>{e}</p> : null;
}

export function FormAlert({ state }: { state: FormState }) {
  if (!state) return null;
  if (state.error) return <div className="alert alert--error" role="alert">{state.error}</div>;
  if (state.ok && state.message) return <div className="alert alert--success" role="status">{state.message}</div>;
  return null;
}
