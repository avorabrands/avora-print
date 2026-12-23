"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Rotates through the announcements set in Admin > Content. */
export function AnnouncementTicker({ messages }: { messages: { text: string; href?: string }[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (messages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % messages.length), 4500);
    return () => clearInterval(t);
  }, [messages.length]);
  const m = messages[i];
  if (!m) return null;
  return <p className="ticker">{m.href ? <Link href={m.href}>{m.text}</Link> : m.text}</p>;
}
