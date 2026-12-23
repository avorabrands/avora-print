"use client";
import { useEffect } from "react";

/**
 * The header dropdowns open on :hover / :focus-within. Clicking a link inside one changes the page
 * without a reload, so the pointer is still over the menu and the link keeps focus: the menu stayed open.
 * This closes the menu on click and lets it open again once the pointer leaves that menu item.
 */
export function MegaMenuCloser() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.(".mega a, .hmenu__panel a");
      const item = link?.closest<HTMLElement>(".nav__item, .hmenu");
      if (!item) return;
      item.dataset.closed = "true";
      (document.activeElement as HTMLElement | null)?.blur?.();
      const reopen = () => { delete item.dataset.closed; };
      item.addEventListener("mouseleave", reopen, { once: true });
      // Touch screens may never send mouseleave: allow reopening on the next tap on its tab.
      item.querySelector(".nav__link, .hmenu__btn")?.addEventListener("pointerdown", reopen, { once: true });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
