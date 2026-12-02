import Link from "next/link";
import { products, type Product } from "@/lib/products";
import { formatPkr, site } from "@/lib/site";
import { Faq } from "./Faq";
import { DeliveryEstimate } from "./DeliveryEstimate";
import { Gallery } from "./Gallery";
import { IconCash, IconChat, IconCheck, IconShield, IconStar, IconTruck } from "./Icons";
import { OrderForm } from "./OrderForm";
import { ProductCard } from "./ProductCard";
import { StickyBuy } from "./StickyBuy";

export function ProductView({ product }: { product: Product }) {
  const from = product.packages[0];
  const off = Math.round((1 - from.price / from.compareAt) * 100);
  const others = products.filter((p) => p.slug !== product.slug).slice(0, 3);

  return (
    <>
      {/* Above the fold: gallery + buy box */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-cream to-transparent" />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 pb-16 pt-6 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pt-12">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="mb-4 text-xs text-stone">
              <Link href="/" className="cursor-pointer hover:text-ink">
                Home
              </Link>
              <span className="mx-2">/</span>
              <Link href="/shop/" className="cursor-pointer hover:text-ink">
                Shop
              </Link>
              <span className="mx-2">/</span>
              <span className="text-ink">{product.shortName}</span>
            </nav>
            <Gallery images={product.images} name={product.name} />
          </div>

          <div className="min-w-0">
            <p className="eyebrow">
              {product.vendor} · {product.tag}
            </p>
            <h1 className="mt-3 font-display text-[34px] leading-[1.1] sm:text-5xl">{product.name}</h1>
            <p className="mt-3 font-serif text-xl italic text-gold-deep">{product.tagline}</p>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="font-display text-4xl tabular-nums">{formatPkr(from.price)}</p>
              <p className="text-lg tabular-nums text-stone-muted line-through">{formatPkr(from.compareAt)}</p>
              {off > 0 ? (
                <span className="rounded-full bg-gold-pale px-2.5 py-1 text-xs font-semibold text-gold-deep">
                  Save {off}%
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-stone">
              {product.sizeNote} · {product.bestFor}
            </p>
            <DeliveryEstimate className="mt-4" />

            <p className="mt-6 text-[15px] leading-relaxed text-stone">{product.description}</p>

            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {product.benefits.slice(0, 4).map((b) => (
                <li key={b} className="flex gap-2.5 text-sm">
                  <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
                  {b}
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <OrderForm product={product} compact />
            </div>
          </div>
        </div>
      </section>

      {/* Trust band */}
      <section className="border-y border-ink/10 bg-cream">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 text-sm sm:px-6 md:grid-cols-4">
          <Trust icon={<IconCash className="h-6 w-6" />} t="Cash on delivery" d="Pay the rider at your door" />
          <Trust icon={<IconTruck className="h-6 w-6" />} t="Nationwide delivery" d={site.deliveryDays} />
          <Trust icon={<IconShield className="h-6 w-6" />} t="Sealed & genuine" d="Same range as our Dubai store" />
          <Trust icon={<IconChat className="h-6 w-6" />} t="WhatsApp care" d="Real people, quick replies" />
        </ul>
      </section>

      {/* Details */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-3">
          <div data-reveal>
            <p className="eyebrow">Why you’ll love it</p>
            <h2 className="mt-3 font-display text-3xl">What it does</h2>
            <ul className="mt-6 space-y-3.5 text-[15px] leading-relaxed text-stone">
              {product.benefits.map((b) => (
                <li key={b} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <p className="eyebrow">Inside</p>
            <h2 className="mt-3 font-display text-3xl">Key ingredients</h2>
            <ul className="mt-6 space-y-5">
              {product.ingredients.map((i) => (
                <li key={i.name} className="border-l-2 border-gold/50 pl-4">
                  <p className="font-serif text-xl italic">{i.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-stone">{i.note}</p>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal>
            <p className="eyebrow">Ritual</p>
            <h2 className="mt-3 font-display text-3xl">How to use</h2>
            <ol className="mt-6 space-y-4 text-[15px] text-stone">
              {product.howTo.map((step, i) => (
                <li key={step} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gold/50 font-display text-gold-deep">
                    {i + 1}
                  </span>
                  <span className="pt-1 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        {product.disclaimer ? (
          <p className="mt-14 rounded-2xl bg-cream px-5 py-4 text-sm leading-relaxed text-stone">{product.disclaimer}</p>
        ) : null}
      </section>

      {product.reviews.length ? (
        <section className="bg-cream py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center font-display text-4xl">From our customers</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {product.reviews.map((r) => (
                <blockquote key={r.name + r.text} className="rounded-3xl bg-white p-7 shadow-card">
                  <div className="flex gap-0.5 text-gold">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <IconStar key={i} className="h-4 w-4" />
                    ))}
                  </div>
                  <p className="mt-4 font-serif text-xl italic leading-snug">“{r.text}”</p>
                  <footer className="mt-5 text-xs uppercase tracking-[0.18em] text-stone">
                    {r.name} · {r.city}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <Faq />

      <section className="border-t border-ink/10 bg-cream py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl">Complete the ritual</h2>
            <Link href="/shop/" className="cursor-pointer text-sm underline decoration-gold underline-offset-4">
              View all
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
            {others.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        </div>
      </section>

      <StickyBuy product={product} />
    </>
  );
}

function Trust({ icon, t, d }: { icon: React.ReactNode; t: string; d: string }) {
  return (
    <li className="flex items-start gap-3">
      <span className="text-gold-deep">{icon}</span>
      <span>
        <span className="block font-medium">{t}</span>
        <span className="text-xs text-stone">{d}</span>
      </span>
    </li>
  );
}
