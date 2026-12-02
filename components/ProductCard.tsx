import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPkr } from "@/lib/site";
import { IconArrow } from "./Icons";
import { ProductImage } from "./ProductImage";

export function ProductCard({ p }: { p: Product }) {
  const from = p.packages[0];
  const off = Math.round((1 - from.price / from.compareAt) * 100);
  return (
    <Link href={`/products/${p.slug}/`} className="group block cursor-pointer" data-reveal data-cat={p.category}>
      <div className="arch relative overflow-hidden bg-cream p-1.5 ring-1 sm:p-2 ring-gold/25 transition duration-500 group-hover:ring-gold/60">
        <div className="arch relative overflow-hidden bg-cream-dark">
          <ProductImage
            base={p.images[0]}
            alt={p.name}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="aspect-[4/5] w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
          />
          {p.images[1] ? (
            <ProductImage
              base={p.images[1]}
              alt=""
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="absolute inset-0 hidden aspect-[4/5] h-full w-full object-cover opacity-0 transition duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100 md:block"
            />
          ) : null}
        </div>
        {off >= 20 ? (
          <span className="absolute left-3 top-[18%] rounded-full bg-ink px-2 py-1 text-[9px] sm:left-5 sm:px-2.5 sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
            −{off}%
          </span>
        ) : null}
      </div>
      <div className="mt-4 text-center sm:mt-5">
        <p className="eyebrow">{p.tag}</p>
        <h3 className="mt-1.5 font-display text-[17px] leading-tight sm:mt-2 sm:text-[22px] transition group-hover:text-gold-deep">{p.shortName}</h3>
        <p className="mt-1 font-serif text-[15px] italic leading-snug text-stone sm:text-[17px]">{p.tagline}</p>
        <p className="mt-2 text-[13px] tabular-nums sm:text-sm">
          <span className="font-semibold">{formatPkr(from.price)}</span>
          <span className="ml-1.5 text-stone-muted line-through sm:ml-2">{formatPkr(from.compareAt)}</span>
        </p>
        <span className="mt-3 inline-flex items-center gap-2 border-b sm:mt-4 border-ink/30 pb-1 text-[11px] font-medium uppercase tracking-[0.2em] transition group-hover:border-gold-deep group-hover:text-gold-deep">
          Order now
          <IconArrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
