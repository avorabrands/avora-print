"use client";
import Link from "next/link";
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container"><div className="empty">
      <h1>Something went wrong</h1>
      <p>Sorry — this page didn&apos;t load properly. Please try again. If it keeps happening, contact us on WhatsApp.</p>
      <div className="row" style={{ gap: 10, justifyContent: "center" }}><button className="btn btn--primary" onClick={reset}>Try again</button><Link className="btn btn--outline" href="/">Go home</Link></div>
    </div></div>
  );
}
