import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <main className="container"><div className="empty" style={{ paddingTop: 96 }}>
      <p className="eyebrow">404</p>
      <h1>We couldn&apos;t find that page</h1>
      <p>The link may be broken or the page may have moved. Try searching or browse our products.</p>
      <form action="/search" className="row" style={{ gap: 8, justifyContent: "center", marginBottom: 16 }}><input name="q" className="input" style={{ maxWidth: 320 }} placeholder="Search products" aria-label="Search products" /><button className="btn btn--primary">Search</button></form>
      <div className="row" style={{ gap: 10, justifyContent: "center" }}><Link className="btn btn--outline" href="/">Go home</Link><Link className="btn btn--outline" href="/products">All products</Link></div>
    </div></main>
  );
}
