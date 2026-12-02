"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconX } from "./Icons";
import { ProductImage } from "./ProductImage";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number | null>(null);

  function go(i: number) {
    const n = (i + images.length) % images.length;
    setActive(n);
    const m = main.current;
    if (m) m.scrollTo({ left: n * m.clientWidth, behavior: "smooth" });
    const el = strip.current?.children[n] as HTMLElement | undefined;
    if (el && strip.current)
      strip.current.scrollTo({
        left: el.offsetLeft - strip.current.clientWidth / 2 + el.clientWidth / 2,
        behavior: "smooth",
      });
  }

  return (
    <div className="lg:sticky lg:top-28">
      <div className="relative overflow-hidden rounded-[32px] bg-cream shadow-lift">
        {/* Swipeable on phones (scroll-snap), arrows on desktop */}
        <div
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== active) setActive(i);
          }}
          ref={main}
        >
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setZoom(i)}
              aria-label={`Zoom image ${i + 1}`}
              className="block w-full shrink-0 cursor-zoom-in snap-center"
            >
              <ProductImage
                base={src}
                alt={i === 0 ? name : `${name} — image ${i + 1}`}
                priority={i === 0}
                className="aspect-square w-full object-cover"
              />
            </button>
          ))}
        </div>
        {images.length > 1 ? (
          <>
            <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-ink/40 px-2.5 py-1.5 backdrop-blur">
              {images.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full bg-white transition-all ${i === active ? "w-5" : "w-1.5 opacity-60"}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/85 text-ink shadow-card backdrop-blur transition hover:bg-white md:grid"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/85 text-ink shadow-card backdrop-blur transition hover:bg-white md:grid"
            >
              ›
            </button>
          </>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div ref={strip} className="relative mt-3 flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === active}
              className={`h-[72px] w-[72px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border-2 transition ${
                i === active ? "border-gold" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={`${src}-640.webp`}
                alt=""
                width={72}
                height={72}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
      {zoom !== null ? (
        <Lightbox
          images={images}
          name={name}
          start={zoom}
          onClose={(i) => {
            setZoom(null);
            go(i);
          }}
        />
      ) : null}
    </div>
  );
}

function Lightbox({
  images,
  name,
  start,
  onClose,
}: {
  images: string[];
  name: string;
  start: number;
  onClose: (index: number) => void;
}) {
  const [i, setI] = useState(start);
  const track = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const iRef = useRef(i);
  iRef.current = i;

  useEffect(() => {
    const t = track.current;
    if (t) t.scrollTo({ left: start * t.clientWidth });
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose(iRef.current);
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function move(d: number) {
    const t = track.current;
    if (!t) return;
    const n = Math.min(images.length - 1, Math.max(0, iRef.current + d));
    t.scrollTo({ left: n * t.clientWidth, behavior: "smooth" });
  }

  // Portal to <body>: the sticky gallery is its own stacking context and would sit under the header.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${name} images`}
      className="fixed inset-0 z-[60] flex flex-col bg-ink/95 backdrop-blur"
    >
      <div className="flex items-center justify-between px-4 py-3 text-cream-light sm:px-6">
        <p className="text-sm tabular-nums text-cream/70">
          {i + 1} / {images.length}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={() => onClose(i)}
          aria-label="Close"
          className="grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white/10 transition hover:bg-white/20"
        >
          <IconX className="h-5 w-5" />
        </button>
      </div>
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          setI(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="flex flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, n) => (
          <div key={src} className="grid w-full shrink-0 snap-center place-items-center p-3 sm:p-8">
            <img
              src={`${src}-1200.webp`}
              alt={`${name} — image ${n + 1}`}
              width={1200}
              height={1200}
              loading={Math.abs(n - start) <= 1 ? "eager" : "lazy"}
              className="max-h-full w-auto max-w-full rounded-2xl object-contain"
            />
          </div>
        ))}
      </div>
      {images.length > 1 ? (
        <div className="flex items-center justify-center gap-3 pb-[max(env(safe-area-inset-bottom),16px)] pt-3">
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={i === 0}
            aria-label="Previous image"
            className="grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white/10 text-xl text-white transition hover:bg-white/20 disabled:opacity-30"
          >
            ‹
          </button>
          <div className="flex gap-1.5">
            {images.map((_, n) => (
              <span
                key={n}
                className={`h-1.5 rounded-full bg-white transition-all ${n === i ? "w-5" : "w-1.5 opacity-40"}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={i === images.length - 1}
            aria-label="Next image"
            className="grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white/10 text-xl text-white transition hover:bg-white/20 disabled:opacity-30"
          >
            ›
          </button>
        </div>
      ) : null}
    </div>,
    document.body,
  );
}
