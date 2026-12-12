import Link from "next/link";
import { JsonLd, breadcrumbLd } from "./JsonLd";

export function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <>
      <JsonLd data={breadcrumbLd(all)} />
      <nav aria-label="Breadcrumb">
        <ol className="crumbs">
          {all.map((it, i) => (
            <li key={it.href}>{i === all.length - 1 ? <span aria-current="page">{it.name}</span> : <Link href={it.href}>{it.name}</Link>}</li>
          ))}
        </ol>
      </nav>
    </>
  );
}
