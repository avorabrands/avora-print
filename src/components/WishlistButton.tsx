"use client";
import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { toggleWishlist } from "@/app/actions/cart";
import { HeartIcon } from "./icons";

export function WishlistButton({ productId, saved: initial = false, variant = "icon" }: { productId: number; saved?: boolean; variant?: "icon" | "text" }) {
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();
  const router = useRouter();
  const path = usePathname();
  const click = () =>
    start(async () => {
      const r = await toggleWishlist(productId);
      if (r.needLogin) return router.push(`/login?next=${encodeURIComponent(path)}`);
      if (r.ok) setSaved(!!r.saved);
    });
  if (variant === "text")
    return (
      <button type="button" onClick={click} aria-pressed={saved} disabled={pending}>
        <HeartIcon size={18} style={saved ? { fill: "#e2475b", stroke: "#e2475b" } : undefined} /> {saved ? "Saved to wishlist" : "Add to wishlist"}
      </button>
    );
  return (
    <button type="button" className="wish-btn" onClick={click} aria-pressed={saved} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} disabled={pending}>
      <HeartIcon size={18} />
    </button>
  );
}
