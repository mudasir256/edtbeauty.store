import { site, waLink } from "@/lib/site";
import { IconWhatsApp } from "./Icons";

/**
 * Corner WhatsApp button on every page and screen size. On phones it rises above the product
 * page's sticky "Order now" bar while that bar is showing (CSS in globals.css, [data-wa-float]).
 * Sits under the mobile menu (z-50) and the photo lightbox (z-60).
 */
export function WhatsAppFloat() {
  return (
    <a
      data-wa-float
      href={waLink(site.whatsapp, "Assalam o Alaikum, mujhe order ke baare mein madad chahiye.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-[max(env(safe-area-inset-bottom),16px)] right-4 z-[45] flex cursor-pointer items-center gap-3 transition-[bottom] duration-300 ease-out sm:right-6 md:bottom-7 md:right-7"
    >
      <span className="pointer-events-none hidden translate-x-2 whitespace-nowrap rounded-full bg-ink px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white opacity-0 shadow-lift transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:block">
        Chat on WhatsApp
      </span>
      <span className="relative grid h-14 w-14 place-items-center rounded-full bg-leaf text-white shadow-lift ring-2 ring-gold-soft ring-offset-2 ring-offset-cream-light transition duration-300 group-hover:scale-105 group-hover:bg-leaf-dark md:h-[60px] md:w-[60px]">
        <span aria-hidden className="absolute inset-0 animate-halo rounded-full bg-leaf/45 motion-reduce:hidden" />
        <IconWhatsApp className="relative h-7 w-7" />
      </span>
    </a>
  );
}
