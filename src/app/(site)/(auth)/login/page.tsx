import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/AuthForms";
import { GoogleButton } from "@/components/GoogleButton";
import { googleEnabled } from "@/lib/google";

export const metadata: Metadata = { title: "Log in", alternates: { canonical: "/login" } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; google?: string }> }) {
  const { next, google } = await searchParams;
  if (await getCurrentUser()) redirect(next?.startsWith("/") ? next : "/account");
  return (<><h1 className="h2">Log in</h1><p className="muted" style={{ margin: "6px 0 24px" }}>Track orders, approve proofs and reorder faster.</p>{googleEnabled() ? <GoogleButton next={next} error={google} /> : null}<LoginForm next={next} /></>);
}
