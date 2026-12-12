"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/account", "Dashboard"], ["/account/orders", "Orders"], ["/account/artwork", "Artwork files"], ["/account/addresses", "Addresses"],
  ["/wishlist", "Wishlist"], ["/account/support", "Support requests"], ["/account/profile", "Profile & password"],
] as const;

export function AccountNav() {
  const path = usePathname();
  return (
    <nav className="side-nav" aria-label="Account">
      {LINKS.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}
    </nav>
  );
}
