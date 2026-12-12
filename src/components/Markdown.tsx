import Link from "next/link";
import { Fragment } from "react";

/** Renders the lightweight markdown used by CMS pages: ## / ### headings, - lists, paragraphs, **bold** and [links](/path). */
function inline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((p, i) => {
    if (p.startsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
    const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (m) return m[2].startsWith("/") ? <Link key={i} className="link" href={m[2]}>{m[1]}</Link> : <a key={i} className="link" href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export function Markdown({ source }: { source: string }) {
  const out: React.ReactNode[] = [];
  let para: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (para.length) out.push(<p key={out.length}>{inline(para.join(" "))}</p>);
    if (list.length) out.push(<ul key={out.length}>{list.map((l, j) => <li key={j}>{inline(l)}</li>)}</ul>);
    para = []; list = [];
  };
  for (const raw of source.replace(/\r/g, "").split("\n")) {
    const l = raw.trim();
    if (!l) { flush(); continue; }
    if (l.startsWith("### ")) { flush(); out.push(<h3 key={out.length}>{inline(l.slice(4))}</h3>); continue; }
    if (l.startsWith("## ")) { flush(); out.push(<h2 key={out.length}>{inline(l.slice(3))}</h2>); continue; }
    if (l.startsWith("- ")) { if (para.length) flush(); list.push(l.slice(2)); continue; }
    if (list.length) flush();
    para.push(l);
  }
  flush();
  return <div className="prose">{out}</div>;
}
