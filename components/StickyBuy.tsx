"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/products";
import { formatPkr, site, waLink } from "@/lib/site";
import { IconWhatsApp } from "./Icons";

/** Phone-only bar: shows after the first screen, hides while the order form is on screen. */
export function StickyBuy({ product }: { product: Product }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let raf = 0;
    function update() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const form = document.getElementById("order");
        const r = form?.getBoundingClientRect();
        const formOnScreen = !!r && r.top < innerHeight - 80 && r.bottom > 80;
        setShow(window.scrollY > 480 && !formOnScreen);
      });
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <>
    <div
      data-sticky-buy
      className={`fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-ink/10 bg-cream-light/95 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
      aria-hidden={!show}
    >
      <a
        href={waLink(site.whatsapp, `Assalam o Alaikum, ${product.shortName} ke baare mein poochna tha.`)}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={show ? 0 : -1}
        aria-label="Ask on WhatsApp"
        className="grid h-14 w-14 shrink-0 cursor-pointer place-items-center rounded-full bg-leaf text-white"
      >
        <IconWhatsApp className="h-6 w-6" />
      </a>
      <a
        href="#order"
        tabIndex={show ? 0 : -1}
        className="flex h-14 flex-1 cursor-pointer items-center justify-between rounded-full bg-ink px-6 text-white"
      >
        <span className="text-[12px] font-medium uppercase tracking-[0.18em]">Order now · COD</span>
        <span className="font-display text-lg tabular-nums">{formatPkr(product.packages[0].price)}</span>
      </a>
    </div>
    </>
  );
}
