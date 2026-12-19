"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/products";
import { formatPkr, site, waLink } from "@/lib/site";
import { IconWhatsApp } from "./Icons";

/**
 * Phone-only bar, like the Levish store's: WhatsApp question, price, "Order now".
 * Shows from the first screen (ad visitors should see the price and the button at once)
 * and hides while the order form itself is on screen. On phones the corner WhatsApp bubble
 * is hidden on product pages, since this bar has its own button (globals.css, [data-wa-float]).
 */
export function StickyBuy({ product }: { product: Product }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let raf = 0;
    function update() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const form = document.getElementById("order");
        const r = form?.getBoundingClientRect();
        const formOnScreen = !!r && r.top < innerHeight - 120 && r.bottom > 120;
        setShow(!formOnScreen);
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

  function goToForm(e: React.MouseEvent) {
    e.preventDefault();
    // Scroll only (no auto-focus): a keyboard popping up would hide the jar choices.
    document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div
      data-sticky-buy
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-cream-light/95 px-3 pb-[max(env(safe-area-inset-bottom),10px)] pt-2.5 backdrop-blur transition-transform duration-300 md:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
      aria-hidden={!show}
    >
      <div className="flex items-center gap-2">
        <a
          href={waLink(site.whatsapp, `Hi Edit Beauty! I have a question about ${product.name}.`)}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={show ? 0 : -1}
          className="flex h-12 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-leaf px-4 text-[13px] font-semibold text-white"
        >
          <IconWhatsApp className="h-4 w-4" />
          Ask
        </a>
        <p className="min-w-0 flex-1 truncate text-center">
          <span className="block font-display text-lg leading-none tabular-nums">{formatPkr(product.packages[0].price)}</span>
          <span className="text-[10px] uppercase tracking-[0.14em] text-stone">Cash on delivery</span>
        </p>
        <a
          href="#order"
          onClick={goToForm}
          tabIndex={show ? 0 : -1}
          className="flex h-12 shrink-0 cursor-pointer items-center rounded-full bg-ink px-6 text-[12px] font-medium uppercase tracking-[0.16em] text-white"
        >
          Order now
        </a>
      </div>
    </div>
  );
}
