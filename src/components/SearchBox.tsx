"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SearchIcon } from "./icons";

type Hit = { slug: string; name: string; image: string; category: string; type: "product" | "category" };

export function SearchBox({ autoFocus = false, onNavigate }: { autoFocus?: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [rawHits, setHits] = useState<Hit[]>([]);
  const hits = q.trim().length < 2 ? [] : rawHits;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (r.ok) { setHits((await r.json()).hits); setOpen(true); setActive(-1); }
      } catch {}
    }, 180);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (href: string) => { setOpen(false); onNavigate?.(); router.push(href); };

  return (
    <form
      ref={box}
      action="/search"
      onSubmit={(e) => {
        e.preventDefault();
        if (active >= 0 && hits[active]) return go(hitHref(hits[active]));
        if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
      }}
      style={{ position: "relative" }}
    >
      <label htmlFor={autoFocus ? "m-search" : "search"} className="sr-only">Search products</label>
      <input
        id={autoFocus ? "m-search" : "search"}
        name="q"
        className="search-input"
        placeholder="Search business cards, boxes, T-shirts…"
        value={q}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && hits.length > 0}
        aria-controls="search-suggest"
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => hits.length && setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
          if (e.key === "Escape") setOpen(false);
        }}
      />
      <button className="search-btn" aria-label="Search"><SearchIcon size={18} /></button>
      {open && q.trim().length >= 2 && (
        <div className="search-suggest" id="search-suggest" role="listbox">
          {hits.length === 0 ? (
            <p className="small muted" style={{ padding: 10 }}>No quick matches. Press Enter to search all products.</p>
          ) : (
            hits.map((h, i) => (
              <Link key={h.type + h.slug} href={hitHref(h)} role="option" aria-selected={i === active} onClick={() => { setOpen(false); onNavigate?.(); }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={h.image} alt="" />
                <span>
                  <strong style={{ display: "block", fontWeight: 600 }}>{h.name}</strong>
                  <span className="xs muted">{h.type === "category" ? "Category" : h.category}</span>
                </span>
              </Link>
            ))
          )}
          <Link href={`/search?q=${encodeURIComponent(q.trim())}`} onClick={() => { setOpen(false); onNavigate?.(); }} className="link" style={{ justifyContent: "center" }}>
            See all results for “{q.trim()}”
          </Link>
        </div>
      )}
    </form>
  );
}

const hitHref = (h: Hit) => (h.type === "category" ? `/categories/${h.slug}` : `/products/${h.slug}`);
