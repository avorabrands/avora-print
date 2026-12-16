import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { RegisterForm } from "@/components/AuthForms";
import { GoogleButton } from "@/components/GoogleButton";
import { googleEnabled } from "@/lib/google";

export const metadata: Metadata = { title: "Create an account", alternates: { canonical: "/register" } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect("/account");
  return (<><h1 className="h2">Create your account</h1><p className="muted" style={{ margin: "6px 0 24px" }}>Save addresses, track every order and keep your artwork in one place.</p>{googleEnabled() ? <GoogleButton next={next} /> : null}<RegisterForm next={next} /></>);
}
