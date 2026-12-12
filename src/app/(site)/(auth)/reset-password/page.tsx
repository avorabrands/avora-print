import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/AuthForms";
export const metadata: Metadata = { title: "Reset password", robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token) return (<><h1 className="h2">Link missing</h1><p className="muted" style={{ margin: "8px 0 16px" }}>Open the link from your reset email, or request a new one.</p><Link className="btn btn--primary" href="/forgot-password">Request a reset link</Link></>);
  return (<><h1 className="h2">Choose a new password</h1><p className="muted" style={{ margin: "6px 0 24px" }}>You&apos;ll be logged in after saving.</p><ResetForm token={token} /></>);
}
