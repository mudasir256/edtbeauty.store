import Link from "next/link";
import { heroProduct, products } from "@/lib/products";
import { MobileMenu } from "./MobileMenu";
import { formatPkr, site } from "@/lib/site";

const notes = [
  "Cash on delivery all over Pakistan",
  `Free delivery on orders over ${formatPkr(site.freeDeliveryFrom)}`,
  "Every order confirmed on WhatsApp",
  "From Edit Beauty Dubai — now in Pakistan",
];

export function Header() {
  return (
    <>
      <div className="overflow-hidden bg-ink text-cream-light">
        <div className="flex w-max animate-marquee gap-12 py-2 text-[11px] uppercase tracking-[0.22em] motion-reduce:animate-none">
          {[...notes, ...notes].map((n, i) => (
            <span key={i} className="flex items-center gap-12 whitespace-nowrap">
              {n}
              <span className="text-gold" aria-hidden>
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream-light/90 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-20 sm:px-6">
          <nav className="hidden items-center gap-7 text-[12px] font-medium uppercase tracking-[0.18em] text-stone md:flex">
            <Link href="/shop/" className="cursor-pointer transition hover:text-ink">
              Shop
            </Link>
            <Link href={`/products/${heroProduct.slug}/`} className="cursor-pointer transition hover:text-ink">
              GlutaWhite
            </Link>
            <Link href="/#ritual" className="cursor-pointer transition hover:text-ink">
              Ritual
            </Link>
          </nav>
          <div className="md:hidden">
            <MobileMenu
              items={products.map((p) => ({
                slug: p.slug,
                name: p.shortName,
                image: p.images[0],
                price: formatPkr(p.packages[0].price),
                tag: p.tag,
              }))}
            />
          </div>

          <Link href="/" className="flex cursor-pointer items-center gap-3" aria-label="Edit Beauty — home">
            <img src="/brand/logo.png" alt="" width={160} height={48} className="h-9 w-auto sm:h-11" />
          </Link>

          <div className="flex items-center justify-end gap-3">
            <Link
              href="/#faq"
              className="hidden cursor-pointer text-[12px] font-medium uppercase tracking-[0.18em] text-stone transition hover:text-ink lg:inline"
            >
              Help
            </Link>
            <Link
              href={`/products/${heroProduct.slug}/#order`}
              className="cursor-pointer whitespace-nowrap rounded-full bg-ink px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition hover:bg-gold-deep sm:px-5"
            >
              Order<span className="hidden sm:inline"> now</span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
