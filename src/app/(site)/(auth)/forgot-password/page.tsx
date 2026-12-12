import type { Metadata } from "next";
import { ForgotForm } from "@/components/AuthForms";
export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };
export default function Page() {
  return (<><h1 className="h2">Forgot your password?</h1><p className="muted" style={{ margin: "6px 0 24px" }}>Enter your account email and we&apos;ll send you a reset link.</p><ForgotForm /></>);
}
