"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type Slide = { eyebrow?: string | null; title: string; offer?: string | null; text?: string | null; cta?: string | null; image: string; href: string; tint: string; fit?: "contain"; dark?: boolean; theme?: "christmas" };

export function BannerSlider({ slides }: { slides: Slide[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const paused = useRef(false);

  const goTo = (i: number) => {
    const el = track.current;
    const child = el?.children[i] as HTMLElement | undefined;
    if (el && child) el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const first = el.children[0] as HTMLElement | undefined;
      const second = el.children[1] as HTMLElement | undefined;
      if (!first || !second) return;
      const atEnd = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
      setActive(atEnd ? el.children.length - 1 : Math.round(el.scrollLeft / (second.offsetLeft - first.offsetLeft)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      const el = track.current;
      if (!el || paused.current || document.hidden) return;
      const step = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
      const atEnd = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: "smooth" });
    }, 5000);
    return () => clearInterval(t);
  }, [slides.length]);

  const pause = () => { paused.current = true; };
  const resume = () => { paused.current = false; };
  return (
    <section className="banners" aria-label="Featured" onPointerEnter={pause} onPointerLeave={resume} onFocus={pause} onBlur={resume}>
      <div className="banners__track" ref={track}>
        {slides.map((s, i) => (
          <Link key={s.title} href={s.href} className={`banner${s.dark ? " banner--dark" : ""}${s.theme ? ` banner--${s.theme}` : ""}`} style={{ background: s.tint }}>
            <div className="banner__text">
              {s.eyebrow && <span className="banner__eyebrow">{s.eyebrow}</span>}
              <strong>{s.title}</strong>
              {s.offer && <b>{s.offer}</b>}
              {s.text && <span>{s.text}</span>}
              <span className="banner__cta">{s.cta ?? "Shop now"}</span>
            </div>
            <div className="banner__img"><Image src={s.image} alt="" fill loading={i < 3 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : undefined} style={s.fit ? { objectFit: s.fit } : undefined} sizes={s.theme ? "(max-width: 480px) 92vw, 340px" : "(max-width: 760px) 50vw, 340px"} /></div>
          </Link>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="banners__dots">
          {slides.map((s, i) => <button key={s.title} type="button" aria-label={`Show banner ${i + 1}: ${s.title}`} aria-current={i === active} onClick={() => goTo(i)} />)}
        </div>
      )}
    </section>
  );
}
