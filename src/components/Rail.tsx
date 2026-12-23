"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronIcon } from "./icons";

/** A sideways-scrolling row with arrow buttons on desktop and swipe on touch screens. */
export function Rail({ label, children }: { label: string; children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const start = el.scrollLeft < 8;
      const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
      setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
    };
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener("scroll", update); };
  }, []);

  const move = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="rail">
      <div className="rail__track" ref={track} role="group" aria-label={label}>{children}</div>
      <button type="button" className="rail__btn rail__btn--prev" aria-label={`Previous: ${label}`} hidden={edge.start} onClick={() => move(-1)}><ChevronIcon /></button>
      <button type="button" className="rail__btn rail__btn--next" aria-label={`Next: ${label}`} hidden={edge.end} onClick={() => move(1)}><ChevronIcon /></button>
    </div>
  );
}
