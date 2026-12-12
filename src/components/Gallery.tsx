"use client";
import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, name }: { images: { url: string; alt: string }[]; name: string }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const img = images[i] ?? images[0];
  if (!img) return null;
  return (
    <div className="gallery">
      <div className="gallery__thumbs" role="tablist" aria-label={`${name} images`}>
        {images.map((im, idx) => (
          <button key={im.url} role="tab" aria-selected={idx === i} aria-current={idx === i} aria-label={`Image ${idx + 1}: ${im.alt}`} onClick={() => { setI(idx); setZoom(false); }}>
            <Image src={im.url} alt="" width={76} height={76} />
          </button>
        ))}
      </div>
      <div
        className="gallery__main"
        data-zoom={zoom}
        onClick={() => setZoom((z) => !z)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
        onMouseLeave={() => setZoom(false)}
        role="button"
        tabIndex={0}
        aria-label={zoom ? "Zoom out" : "Zoom in"}
        onKeyDown={(e) => {
          if (e.key === "Enter") setZoom((z) => !z);
          if (e.key === "ArrowRight") setI((x) => (x + 1) % images.length);
          if (e.key === "ArrowLeft") setI((x) => (x - 1 + images.length) % images.length);
        }}
      >
        <Image src={img.url} alt={img.alt} fill priority sizes="(max-width: 960px) 100vw, 55vw" style={{ transformOrigin: origin }} quality={85} />
        <span className="gallery__hint">{zoom ? "Click to zoom out" : "Click to zoom"} · {i + 1}/{images.length}</span>
      </div>
    </div>
  );
}
