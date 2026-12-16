"use client";
import Link from "next/link";
import { useActionState } from "react";
import { forgotPassword, login, register, resetPassword } from "@/app/actions/auth";
import { FieldError, FormAlert, SpamGuard, SubmitButton, type FormState } from "./FormBits";
import { PasswordInput } from "@/components/PasswordInput";

export function LoginForm({ next }: { next?: string }) {
  const [s, act] = useActionState(login, null as FormState);
  return (
    <form action={act} className="form" noValidate>
      <FormAlert state={s} />
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" autoComplete="email" required defaultValue={s?.data?.email} /></div>
      <div className="field"><div className="row row--between"><label htmlFor="password">Password</label><Link className="link small" href="/forgot-password">Forgot password?</Link></div><PasswordInput id="password" name="password" className="input" autoComplete="current-password" required /></div>
      <SubmitButton className="btn btn--primary btn--lg btn--block" pendingText="Logging in…">Log in</SubmitButton>
      <p className="small center">New to Avora Print? <Link className="link" href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Create an account</Link></p>
    </form>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [s, act] = useActionState(register, null as FormState);
  return (
    <form action={act} className="form" noValidate>
      <FormAlert state={s} />
      <SpamGuard />
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" className="input" autoComplete="name" required defaultValue={s?.data?.name} /><FieldError state={s} name="name" /></div>
      <div className="form-row">
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" autoComplete="email" required defaultValue={s?.data?.email} /><FieldError state={s} name="email" /></div>
        <div className="field"><label htmlFor="phone">Mobile</label><input id="phone" name="phone" type="tel" className="input" autoComplete="tel" required defaultValue={s?.data?.phone} /><FieldError state={s} name="phone" /></div>
      </div>
      <div className="field"><label htmlFor="password">Password</label><PasswordInput id="password" name="password" className="input" autoComplete="new-password" required minLength={8} aria-describedby="pw-hint" /><p className="hint" id="pw-hint">At least 8 characters, with a letter and a number.</p><FieldError state={s} name="password" /></div>
      <label className="checkbox small"><input type="checkbox" name="marketing" /> Email me about new products and offers</label>
      <SubmitButton className="btn btn--primary btn--lg btn--block" pendingText="Creating account…">Create account</SubmitButton>
      <p className="small muted center">By creating an account you agree to our <Link className="link" href="/terms">Terms</Link> and <Link className="link" href="/privacy-policy">Privacy Policy</Link>.</p>
      <p className="small center">Already have an account? <Link className="link" href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Log in</Link></p>
    </form>
  );
}

export function ForgotForm() {
  const [s, act] = useActionState(forgotPassword, null as FormState);
  return (
    <form action={act} className="form" noValidate>
      <FormAlert state={s} />
      {!s?.ok && (<>
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" autoComplete="email" required /></div>
        <SubmitButton className="btn btn--primary btn--lg btn--block" pendingText="Sending…">Send reset link</SubmitButton>
      </>)}
      <p className="small center"><Link className="link" href="/login">Back to log in</Link></p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [s, act] = useActionState(resetPassword, null as FormState);
  return (
    <form action={act} className="form" noValidate>
      <FormAlert state={s} />
      <input type="hidden" name="token" value={token} />
      <div className="field"><label htmlFor="password">New password</label><PasswordInput id="password" name="password" className="input" autoComplete="new-password" required /><FieldError state={s} name="password" /></div>
      <div className="field"><label htmlFor="confirm">Confirm password</label><PasswordInput id="confirm" name="confirm" className="input" autoComplete="new-password" required /><FieldError state={s} name="confirm" /></div>
      <SubmitButton className="btn btn--primary btn--lg btn--block" pendingText="Saving…">Set new password</SubmitButton>
    </form>
  );
}
