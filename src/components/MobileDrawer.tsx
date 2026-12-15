"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CloseIcon, MenuIcon } from "./icons";
import { SearchBox } from "./SearchBox";

type G = { label: string; href: string; children: { name: string; slug: string }[] };

export function MobileDrawer({ groups, extra, loggedIn }: { groups: G[]; extra: { label: string; href: string }[]; loggedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) { setLastPath(path); setOpen(false); }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  return (
    <>
      <button className="icon-btn menu-toggle" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
        <MenuIcon />
      </button>
      <div className="drawer-backdrop" data-open={open} onClick={() => setOpen(false)} />
      <div className="drawer" data-open={open} role="dialog" aria-modal="true" aria-label="Menu" inert={!open} onClick={(e) => { if ((e.target as Element).closest("a")) setOpen(false); }}>
        <div className="drawer__head">
          <strong>Menu</strong>
          <button className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)}><CloseIcon /></button>
        </div>
        <div className="drawer__search"><SearchBox autoFocus onNavigate={() => setOpen(false)} /></div>
        <div className="drawer__body">
          {groups.map((g) =>
            g.children.length ? (
              <details key={g.label}>
                <summary>{g.label}</summary>
                <div className="drawer__sub">
                  {g.children.map((c) => <Link key={c.slug} href={`/categories/${c.slug}`}>{c.name}</Link>)}
                  <Link href={g.href} className="link" style={{ gridColumn: "1/-1" }}>View all {g.label}</Link>
                </div>
              </details>
            ) : (
              <Link key={g.label} href={g.href} className="drawer__plain">{g.label}</Link>
            ),
          )}
          {extra.map((e) => <Link key={e.href} href={e.href} className="drawer__plain" style={{ fontWeight: 500 }}>{e.label}</Link>)}
          <Link href="/wishlist" className="drawer__plain">Wishlist</Link>
          <Link href={loggedIn ? "/account" : "/login"} className="drawer__plain">{loggedIn ? "My Account" : "Login / Register"}</Link>
        </div>
      </div>
    </>
  );
}
