import type { Metadata } from "next";
import Link from "next/link";
import { TrackForm } from "@/components/TrackForm";

export const metadata: Metadata = { title: "Track your order", description: "Check the live status of your Avora Print order with your order number and email or phone.", alternates: { canonical: "/track-order" } };

export default async function TrackOrder({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  return (
    <div className="container" style={{ maxWidth: 560, padding: "48px 16px 80px" }}>
      <p className="eyebrow">Order tracking</p>
      <h1 className="h2">Track your order</h1>
      <p className="muted" style={{ margin: "8px 0 24px" }}>Enter the order number from your confirmation email along with the email address or phone number used at checkout.</p>
      <div className="card card--pad"><TrackForm order={order} /></div>
      <p className="small muted" style={{ marginTop: 16 }}>Have an account? <Link className="link" href="/account/orders">See all your orders</Link>.</p>
    </div>
  );
}
