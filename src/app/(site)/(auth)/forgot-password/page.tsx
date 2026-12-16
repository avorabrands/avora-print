import type { Metadata } from "next";
import { ForgotForm } from "@/components/AuthForms";
import { canSendEmail } from "@/lib/mail";
import { getSettings, whatsappLink } from "@/lib/settings";
export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Page() {
  if (!canSendEmail()) {
    const { contact } = await getSettings();
    return (<><h1 className="h2">Forgot your password?</h1><p className="muted" style={{ margin: "6px 0 24px" }}>Password reset by email isn&apos;t available yet. Message us on WhatsApp from the phone number on your account and we&apos;ll help you get back in.</p><a className="btn btn--primary btn--block" href={whatsappLink(contact.whatsapp, "Hi Avora Print, I can't log in to my account and need a password reset.")} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a></>);
  }
  return (<><h1 className="h2">Forgot your password?</h1><p className="muted" style={{ margin: "6px 0 24px" }}>Enter your account email and we&apos;ll send you a reset link.</p><ForgotForm /></>);
}
