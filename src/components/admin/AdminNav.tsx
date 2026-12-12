"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
export function AdminNav({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);
  // On phones the nav is a horizontal strip: keep the current section visible.
  useEffect(() => {
    const el = nav.current;
    const active = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && active && el.scrollWidth > el.clientWidth) el.scrollLeft = active.offsetLeft - el.clientWidth / 2 + active.offsetWidth / 2;
  }, [path]);
  return <nav ref={nav} className="admin__nav" aria-label="Admin sections">{links.map((l) => <Link key={l.href} href={l.href} aria-current={(l.href === "/admin" ? path === l.href : path.startsWith(l.href)) ? "page" : undefined}>{l.label}</Link>)}</nav>;
}
