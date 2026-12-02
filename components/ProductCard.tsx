import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPkr } from "@/lib/site";
import { IconArrow } from "./Icons";
import { ProductImage } from "./ProductImage";

const SIZES = "(min-width: 1024px) 33vw, 50vw";

export function ProductCard({ p }: { p: Product }) {
  const from = p.packages[0];
  const off = Math.round((1 - from.price / from.compareAt) * 100);
  return (
    // The scroll reveal owns the link's transform, so the hover lift lives on the inner card.
    <Link
      href={`/products/${p.slug}/`}
      className="group block h-full cursor-pointer rounded-[26px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-deep"
      data-reveal
      data-cat={p.category}
    >
      <article className="relative flex h-full flex-col overflow-hidden rounded-[26px] bg-cream-light shadow-card ring-1 ring-gold/25 transition duration-500 ease-out group-hover:-translate-y-1.5 group-hover:shadow-lift group-hover:ring-gold/60">
        {/* Photo, edge to edge */}
        <div className="relative overflow-hidden bg-cream-dark">
          <ProductImage
            base={p.images[0]}
            alt={p.name}
            sizes={SIZES}
            className="aspect-[4/5] w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
          />
          {p.images[1] ? (
            <ProductImage
              base={p.images[1]}
              alt=""
              sizes={SIZES}
              className="absolute inset-0 hidden h-full w-full object-cover opacity-0 transition duration-700 ease-out group-hover:scale-[1.05] group-hover:opacity-100 md:block"
            />
          ) : null}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-ink/25 to-transparent" />
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/85 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-gold-deep shadow-sm ring-1 ring-gold/25 backdrop-blur sm:left-3.5 sm:top-3.5 sm:px-3 sm:text-[10px]">
            {p.tag}
          </span>
          {off >= 20 ? (
            <span className="absolute right-2.5 top-2.5 rounded-full bg-ink px-2 py-1 text-[10px] font-semibold tabular-nums text-gold-soft sm:right-3.5 sm:top-3.5 sm:px-2.5 sm:text-[11px]">
              −{off}%
            </span>
          ) : null}
        </div>

        <div className="relative flex flex-1 flex-col items-center px-3 pb-3 pt-4 text-center sm:px-5 sm:pb-5 sm:pt-6">
          {/* Gold diamond on the seam */}
          <span aria-hidden className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-gold ring-4 ring-cream-light" />
          <h3 className="font-display text-[17px] leading-tight transition group-hover:text-gold-deep sm:text-[23px]">{p.shortName}</h3>
          <p className="mt-1 font-serif text-[14px] italic leading-snug text-stone sm:text-[17px]">{p.tagline}</p>
          <p className="mt-2.5 flex flex-wrap items-baseline justify-center gap-x-1.5 tabular-nums sm:mt-3 sm:gap-x-2">
            <span className="whitespace-nowrap text-[15px] font-semibold text-ink sm:text-[17px]">{formatPkr(from.price)}</span>
            <span className="whitespace-nowrap text-[12px] text-stone-muted line-through sm:text-[13px]">{formatPkr(from.compareAt)}</span>
          </p>

          {/* A span, not a button: the whole card is already the link. */}
          <div className="mt-auto w-full pt-3.5 sm:pt-5">
            <span className="relative flex h-11 w-full items-center justify-between overflow-hidden rounded-full bg-ink pl-4 pr-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition duration-300 group-hover:bg-ink-soft sm:h-12 sm:pl-6 sm:text-[12px] sm:tracking-[0.2em]">
              <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_30%,rgba(230,205,142,.3)_50%,transparent_70%)] transition-transform duration-700 ease-out group-hover:translate-x-full motion-reduce:hidden" />
              <span className="relative">Order now</span>
              <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gold text-ink transition-transform duration-300 group-hover:translate-x-0.5 sm:h-9 sm:w-9">
                <IconArrow className="h-3.5 w-3.5" />
              </span>
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
