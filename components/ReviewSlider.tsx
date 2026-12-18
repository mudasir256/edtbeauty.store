"use client";

import { useEffect, useRef, useState } from "react";
import type { Review } from "@/lib/products";
import { IconArrow, IconCheck, IconStar } from "./Icons";

function Stars({ n }: { n: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <IconStar key={i} className={`h-3.5 w-3.5 ${i < n ? "text-gold" : "text-ink/15"}`} />
      ))}
    </span>
  );
}

/** Horizontal review slider: swipe on phones, arrows on all screens, slow auto-advance that pauses on touch or hover. */
export function ReviewSlider({ reviews, thumb, productName }: { reviews: Review[]; thumb: string; productName: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const w = card ? card.offsetWidth + 16 : el.clientWidth;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    const atStart = el.scrollLeft <= 8;
    if (dir === 1 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir === -1 && atStart) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    else el.scrollBy({ left: dir * w, behavior: "smooth" });
  };

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => step(1), 4500);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div
      className="relative mt-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onFocusCapture={() => setPaused(true)}
    >
      <div
        ref={track}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
        aria-label="Customer reviews"
      >
        {reviews.map((r, i) => (
          <figure
            key={r.name + i}
            data-card
            className="flex w-[85%] shrink-0 snap-start flex-col rounded-3xl bg-white p-5 shadow-card ring-1 ring-gold/15 sm:w-[calc(50%-8px)] sm:p-6 lg:w-[calc(33.333%-11px)]"
          >
            <div className="flex items-center gap-3">
              <img
                src={r.photo || thumb}
                alt={r.photo ? `Photo from ${r.name}` : productName}
                loading="lazy"
                className="h-14 w-14 shrink-0 rounded-2xl bg-cream object-cover ring-1 ring-gold/20"
              />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold">{r.name}</p>
                <p className="text-[12px] text-stone">{r.city}</p>
                <div className="mt-1">
                  <Stars n={r.rating ?? 5} />
                </div>
              </div>
            </div>
            <blockquote className="mt-4 flex-1 font-serif text-[18px] italic leading-snug">“{r.text}”</blockquote>
            {r.verified || r.source ? (
              <figcaption className="mt-4 flex items-center gap-1 border-t border-ink/5 pt-3 text-[10px] uppercase tracking-[0.16em] text-leaf">
                {r.verified ? (
                  <>
                    <IconCheck className="h-3 w-3" /> Verified buyer
                  </>
                ) : null}
                {r.source ? <span className="text-stone">{r.verified ? " · " : ""}{r.source}</span> : null}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous reviews"
          className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-ink/15 transition hover:border-ink hover:bg-ink hover:text-gold-soft"
        >
          <IconArrow className="h-4 w-4 rotate-180" />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next reviews"
          className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-ink/15 transition hover:border-ink hover:bg-ink hover:text-gold-soft"
        >
          <IconArrow className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
