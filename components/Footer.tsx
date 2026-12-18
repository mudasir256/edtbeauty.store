import Link from "next/link";
import { products } from "@/lib/products";
import { site, waLink } from "@/lib/site";
import { IconWhatsApp } from "./Icons";
import { SocialLinks } from "./SocialLinks";

export function Footer() {
  return (
    <footer className="relative mt-0 overflow-hidden bg-ink text-cream">
      <div className="pointer-events-none absolute inset-0 grain opacity-[0.06]" />
      <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-16 sm:px-6">
        <div className="text-center">
          <img
            src="/brand/logo.png"
            alt="Edit Beauty"
            width={600}
            height={139}
            loading="lazy"
            className="mx-auto h-12 w-auto opacity-95 brightness-0 invert sm:h-14"
          />
          <div className="ornament mx-auto mt-6 max-w-[200px]">
            <span className="text-xs">✦</span>
          </div>
          <p className="mt-4 font-serif text-xl italic text-gold-soft">{site.tagline}</p>
          <div className="mt-7 flex flex-col items-center gap-3">
            <p className="text-[10px] uppercase tracking-[0.3em] text-cream/55">Follow the ritual</p>
            <SocialLinks tone="dark" />
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-white/10 pt-10 text-[13px] sm:mt-14 sm:grid-cols-3 sm:text-sm">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold-soft">The collection</p>
            <ul className="mt-4 space-y-2.5 text-cream/75">
              {products.map((p) => (
                <li key={p.slug}>
                  <Link href={`/products/${p.slug}/`} className="cursor-pointer transition hover:text-white">
                    {p.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold-soft">Ordering</p>
            <ul className="mt-4 space-y-2.5 leading-relaxed text-cream/75">
              <li>Cash on delivery, nationwide</li>
              <li>Delivery in {site.deliveryDays}</li>
              <li>Free delivery all over Pakistan</li>
              <li>7-day returns on unopened, sealed items</li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold-soft">Talk to us</p>
            <p className="mt-4 leading-relaxed text-cream/75">
              Questions about your skin, an order or delivery? Message us — a real person replies.
            </p>
            <a
              href={waLink(site.whatsapp, "Assalam o Alaikum, Edit Beauty ke baare mein poochna tha.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-leaf px-5 py-3 text-white transition hover:bg-leaf-dark"
            >
              <IconWhatsApp className="h-4 w-4" /> WhatsApp us
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] tracking-wide text-cream/45 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {site.domain} · Edit Beauty Pakistan
          </p>
          <p>Cosmetic products. Individual results vary.</p>
        </div>
      </div>
    </footer>
  );
}
