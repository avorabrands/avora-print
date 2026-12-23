"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** A category tab that marks itself current on its own page and on the pages in `match`. */
export function NavTab({ href, match = [], children }: { href: string; match?: string[]; children: React.ReactNode }) {
  const path = usePathname();
  const current = path === href || match.includes(path);
  return <Link href={href} className="nav__link" aria-current={current ? "page" : undefined}>{children}</Link>;
}
