"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export function AnnouncementBar({ messages }: { messages: { text: string; href?: string }[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (messages.length < 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setInterval(() => setI((x) => (x + 1) % messages.length), 4500);
    return () => clearInterval(t);
  }, [messages.length]);
  const m = messages[i];
  return (
    <div className="announce">
      <div className="container announce__inner">
        <div className="announce__links" style={{ minWidth: 180 }}>
          <Link href="/track-order">Track Order</Link>
          <Link href="/business-solutions">Business Solutions</Link>
        </div>
        <p className="announce__msg" aria-live="polite">
          {m ? (m.href ? <Link href={m.href}>{m.text}</Link> : m.text) : null}
        </p>
        <div className="announce__links" style={{ minWidth: 180, justifyContent: "flex-end" }}>
          <Link href="/design-services">Design Help</Link>
          <Link href="/faq">Help Center</Link>
        </div>
      </div>
    </div>
  );
}
