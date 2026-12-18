import Link from "next/link";
import { Faq } from "@/components/Faq";
import { IconArrow, IconCash, IconLeaf, IconMoon, IconShield, IconSparkle, IconTruck } from "@/components/Icons";
import { OrderForm } from "@/components/OrderForm";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { Reviews } from "@/components/Reviews";
import { StickyBuy } from "@/components/StickyBuy";
import { categories, heroProduct, products } from "@/lib/products";
import { formatPkr, site } from "@/lib/site";

export default function HomePage() {
  const p = heroProduct;
  const from = p.packages[0];

  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-cream via-cream to-cream-light">
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.07]" />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(196,151,63,.28),transparent_65%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-9 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-24 lg:pt-16">
          <div className="animate-rise text-center lg:text-left">
            <p className="eyebrow">Edit Beauty · now in Pakistan</p>
            <h1 className="mt-4 font-display text-[42px] leading-[1.02] sm:text-6xl lg:text-[72px]">
              Wake up to
              <span className="gold-text block animate-shine pb-1 font-serif text-[52px] font-medium italic leading-[1.05] motion-reduce:animate-none sm:text-7xl lg:text-[84px]">
                radiant-looking
              </span>
              skin.
            </h1>
            <p className="mx-auto mt-6 max-w-md text-[16px] leading-relaxed text-stone lg:mx-0">
              {p.name} — a rich overnight cream with glutathione, niacinamide and hyaluronic acid. Loved in Dubai,
              now delivered to your door anywhere in Pakistan.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <a
                href="#order"
                className="inline-flex h-14 w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-ink px-9 text-[12px] font-medium uppercase tracking-[0.22em] text-white shadow-lift transition hover:bg-gold-deep sm:w-auto"
              >
                Order now · COD
              </a>
              <Link
                href="/shop/"
                className="inline-flex h-14 w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-ink/20 px-8 text-[12px] font-medium uppercase tracking-[0.22em] transition hover:border-ink sm:w-auto"
              >
                The collection
              </Link>
            </div>

            <p className="mt-5 text-sm text-stone">
              From <span className="font-semibold text-ink">{formatPkr(from.price)}</span>
              <span className="ml-2 line-through">{formatPkr(from.compareAt)}</span>
              <span className="mx-2 text-gold">✦</span>
              Free delivery all over Pakistan
            </p>
          </div>

          <div className="relative order-first mx-auto w-full max-w-[236px] animate-rise [animation-delay:.15s] sm:max-w-[360px] lg:order-none lg:max-w-[440px]">
            {/* Classical ornament rings behind the arch */}
            <svg
              aria-hidden
              viewBox="0 0 400 400"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-0 w-[150%] -translate-x-1/2 -translate-y-1/2 text-gold/35 motion-safe:animate-[spin_120s_linear_infinite]"
            >
              <circle cx="200" cy="200" r="196" fill="none" stroke="currentColor" strokeWidth=".6" />
              <circle cx="200" cy="200" r="182" fill="none" stroke="currentColor" strokeWidth=".4" strokeDasharray="2 6" />
              {Array.from({ length: 12 }).map((_, i) => (
                <path
                  key={i}
                  d="M200 4 l3 7 -3 7 -3 -7z"
                  fill="currentColor"
                  transform={`rotate(${i * 30} 200 200)`}
                />
              ))}
            </svg>
            <div className="arch absolute -inset-3 border border-gold/40" aria-hidden />
            <div className="arch relative overflow-hidden bg-cream-dark shadow-lift">
              <ProductImage
                base={p.images[0]}
                alt={p.name}
                priority
                sizes="(min-width: 1024px) 440px, 90vw"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/15 via-transparent to-transparent" />
            </div>
            {/* Texture close-up */}
            <div className="absolute -bottom-6 -left-4 hidden h-32 w-32 overflow-hidden rounded-full border-[5px] border-cream-light shadow-lift sm:block lg:-left-14 lg:h-40 lg:w-40">
              <ProductImage base={p.images[1]} alt="" sizes="160px" className="h-full w-full scale-[1.9] object-cover object-[22%_78%]" />
            </div>
            {/* Badges sit on the arch's empty corners, never over the jar's label */}
            <div className="absolute -right-12 bottom-3 animate-float rounded-2xl bg-white/95 px-3.5 py-2.5 shadow-lift backdrop-blur motion-reduce:animate-none sm:-right-14 sm:bottom-8 sm:px-4 sm:py-3">
              <p className="text-[9px] uppercase tracking-[0.2em] text-stone sm:text-[10px]">Overnight ritual</p>
              <p className="mt-0.5 font-display text-[15px] sm:text-lg">30g · all skin types</p>
            </div>
            <div className="absolute -left-12 top-6 animate-float rounded-2xl bg-ink px-3.5 py-2.5 text-cream-light shadow-lift [animation-delay:1.4s] motion-reduce:animate-none sm:-left-12 sm:top-10 sm:px-4 sm:py-3">
              <p className="text-[9px] uppercase tracking-[0.2em] text-gold-soft sm:text-[10px]">Bestseller</p>
              <p className="mt-0.5 font-serif text-[16px] italic sm:text-lg">from Dubai</p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Promise band ───────────── */}
      <section className="bg-ink text-cream-light">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-7 px-4 py-9 sm:px-6 md:grid-cols-4">
          <PromiseItem icon={<IconCash className="h-6 w-6" />} t="Cash on delivery" d="Pay when it arrives" />
          <PromiseItem icon={<IconTruck className="h-6 w-6" />} t="All of Pakistan" d={site.deliveryDays} />
          <PromiseItem icon={<IconShield className="h-6 w-6" />} t="Sealed & genuine" d="Our Dubai range" />
          <PromiseItem icon={<IconLeaf className="h-6 w-6" />} t="Gentle formulas" d="For daily rituals" />
        </ul>
      </section>

      {/* ───────────── Ritual ───────────── */}
      <section id="ritual" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-2xl text-center" data-reveal>
          <p className="eyebrow">The night ritual</p>
          <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
            Three quiet minutes,
            <span className="font-serif italic text-gold-deep"> every evening.</span>
          </h2>
          <p className="mt-5 text-stone">
            No overnight miracles — just a rich cream, used consistently, that keeps skin hydrated and helps it look
            brighter and more even over time.
          </p>
        </div>

        <div className="mt-16 grid items-center gap-12 lg:grid-cols-2">
          <div className="relative mx-auto w-full max-w-md" data-reveal>
            <div className="overflow-hidden rounded-[32px] shadow-lift">
              <ProductImage base={p.images[1]} alt="GlutaWhite cream texture" className="aspect-square w-full object-cover" />
            </div>
            <div className="absolute -bottom-6 -right-3 hidden rounded-2xl bg-cream-light px-5 py-4 shadow-lift sm:block">
              <p className="font-serif text-3xl italic text-gold-deep">3 min</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-stone">every evening</p>
            </div>
          </div>
          <ol className="space-y-8">
            {[
              { i: <IconLeaf className="h-5 w-5" />, t: "Cleanse", d: "Wash your face and pat it dry. Clean skin takes the cream in best." },
              { i: <IconSparkle className="h-5 w-5" />, t: "Apply a pea-size", d: "Massage gently over face and neck, avoiding the eye area." },
              { i: <IconMoon className="h-5 w-5" />, t: "Rest & repeat", d: "Leave it on overnight. Use nightly, and wear SPF in the day." },
            ].map((s, n) => (
              <li key={s.t} className="flex gap-5" data-reveal>
                <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold/50 bg-cream text-gold-deep">
                  {s.i}
                  <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-ink font-display text-xs text-white">
                    {n + 1}
                  </span>
                </span>
                <div>
                  <h3 className="font-display text-2xl">{s.t}</h3>
                  <p className="mt-1.5 leading-relaxed text-stone">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── Ingredients ───────────── */}
      <section className="relative overflow-hidden bg-cream py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.06]" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center" data-reveal>
            <p className="eyebrow">Inside the jar</p>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">Four ingredients, one ritual</h2>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-4 lg:grid-cols-4">
            {p.ingredients.map((ing, i) => (
              <div
                key={ing.name}
                data-reveal
                className="group rounded-[24px] border border-gold/25 bg-cream-light p-5 transition duration-300 hover:-translate-y-1 hover:border-gold/60 hover:shadow-lift sm:rounded-[28px] sm:p-7"
              >
                <p className="font-serif text-4xl italic text-gold/70 sm:text-5xl">0{i + 1}</p>
                <h3 className="mt-4 font-display text-[19px] leading-tight sm:mt-6 sm:text-2xl">{ing.name}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-stone sm:text-sm">{ing.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Shop by category ───────────── */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 sm:pt-28">
        <div className="text-center" data-reveal>
          <p className="eyebrow">Shop by ritual</p>
          <h2 className="mt-4 font-display text-4xl sm:text-5xl">
            Find <span className="font-serif italic text-gold-deep">your</span> edit
          </h2>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/shop/?c=${c.id}`}
              data-reveal
              className="group relative block cursor-pointer overflow-hidden rounded-[28px] bg-cream-dark"
            >
              <ProductImage
                base={c.image}
                alt=""
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="aspect-[3/4] w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-cream-light sm:p-6">
                <h3 className="font-display text-2xl sm:text-[28px]">{c.label}</h3>
                <p className="mt-1 hidden text-xs text-cream/75 sm:block">{c.blurb}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-gold-soft">
                  Shop
                  <IconArrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────────── Collection ───────────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-end sm:text-left" data-reveal>
          <div>
            <p className="eyebrow">The collection</p>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">Curated for your ritual</h2>
          </div>
          <Link href="/shop/" className="cursor-pointer text-sm underline decoration-gold underline-offset-4 hover:text-gold-deep">
            Shop everything
          </Link>
        </div>
        {/* Phones: one swipeable row with the next card peeking. Larger screens: a grid. */}
        <div className="no-scrollbar -mx-4 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-1 sm:mx-0 sm:mt-14 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {products
            .filter((x) => !x.hero)
            .slice(0, 6)
            .map((x) => (
              <div key={x.slug} className="w-[68%] shrink-0 snap-center sm:w-auto">
                <ProductCard p={x} />
              </div>
            ))}
        </div>
        <p className="mt-4 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] text-stone-muted sm:hidden" aria-hidden>
          Swipe <IconArrow className="h-3.5 w-3.5" />
        </p>
      </section>

      {/* ───────────── Quote ───────────── */}
      <section className="bg-ink py-20 text-center text-cream-light sm:py-24">
        <div className="mx-auto max-w-3xl px-4" data-reveal>
          <div className="ornament mx-auto max-w-xs">
            <span className="text-sm">✦</span>
          </div>
          <p className="mt-8 font-serif text-3xl italic leading-snug sm:text-[44px] sm:leading-[1.2]">
            “Beautiful skin isn’t a miracle.
            <br className="hidden sm:block" /> It’s a ritual you keep.”
          </p>
          <p className="mt-6 text-[11px] uppercase tracking-[0.3em] text-gold-soft">Edit Beauty · Dubai → Pakistan</p>
        </div>
      </section>

      {/* ───────────── Mosaic ───────────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="text-center" data-reveal>
          <p className="eyebrow">Moments of ritual</p>
          <h2 className="mt-4 font-display text-4xl sm:text-5xl">Made to be enjoyed, slowly</h2>
        </div>
        <div className="mt-12 grid grid-flow-dense auto-rows-[160px] grid-cols-2 gap-3 sm:auto-rows-[230px] sm:gap-4 lg:grid-cols-4">
          {mosaic.map((m, i) => (
            <Link
              key={m.image}
              href={`/products/${m.slug}/`}
              data-reveal
              className={`group relative block cursor-pointer overflow-hidden rounded-[24px] bg-cream-dark ${m.span}`}
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <ProductImage
                base={m.image}
                alt={m.caption}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
              />
              <span className="absolute bottom-3 left-3 translate-y-2 rounded-full bg-cream-light/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] opacity-0 backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                {m.caption}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────────── How ordering works ───────────── */}
      <section className="border-y border-gold/20 bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center" data-reveal>
            <p className="eyebrow">Simple & safe</p>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">How ordering works</h2>
          </div>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
            <span aria-hidden className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent md:block" />
            {[
              ["I", "Place your order", "Choose a set and fill in your address. No card, no account — one minute."],
              ["II", "We confirm on WhatsApp", "Our team messages or calls you to confirm the order and address."],
              ["III", "Pay at your door", `Your parcel arrives in ${site.deliveryDays}. Pay the rider in cash.`],
            ].map(([n, t, d]) => (
              <li key={n} className="relative text-center" data-reveal>
                <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold/60 bg-cream-light font-serif text-2xl italic text-gold-deep shadow-card">
                  {n}
                </span>
                <h3 className="mt-5 font-display text-2xl">{t}</h3>
                <p className="mx-auto mt-2 max-w-xs text-[15px] leading-relaxed text-stone">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── Order ───────────── */}
      <section className="relative bg-gradient-to-b from-cream-light to-cream py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:items-start">
          <div className="lg:sticky lg:top-28" data-reveal>
            <p className="eyebrow">Order in one minute</p>
            <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
              {p.shortName}
              <span className="block font-serif italic text-gold-deep">delivered to your door.</span>
            </h2>
            <div className="mt-8 overflow-hidden rounded-[32px] shadow-lift">
              <ProductImage base={p.images[0]} alt={p.name} className="aspect-[5/4] w-full object-cover" />
            </div>
            <ul className="mt-8 space-y-3 text-[15px] text-stone">
              <li>
                <span className="font-medium text-ink">No advance payment.</span> Pay cash to the rider.
              </li>
              <li>
                <span className="font-medium text-ink">We call or WhatsApp first</span> to confirm your address.
              </li>
              <li>
                <span className="font-medium text-ink">Delivery in {site.deliveryDays}</span> to every city in Pakistan.
              </li>
            </ul>
          </div>
          <OrderForm product={p} />
        </div>
      </section>

      <Reviews product={p} />
      <Faq />
      <StickyBuy product={p} />
    </>
  );
}

// Photography only — no ad graphics with printed text. Phones show 4 tiles, desktop 5 (two full rows).
const mosaic = [
  { image: "/products/mask/4", slug: "organic-moroccan-face-mask", caption: "Moroccan mask", span: "row-span-2" },
  { image: "/products/kamira-cream/1", slug: "kamira-gold-caviar-cream", caption: "Gold & caviar cream", span: "" },
  { image: "/products/kamira-serum/1", slug: "kamira-gold-caviar-serum", caption: "Gold & caviar", span: "col-span-2 lg:col-span-1 lg:row-span-2" },
  { image: "/products/hair-oil/1", slug: "hair-nourishing-elixir-oil", caption: "Hair elixir", span: "hidden lg:block lg:row-span-2" },
  { image: "/products/hair-oil/4", slug: "hair-nourishing-elixir-oil", caption: "Pure oils", span: "" },
];

function PromiseItem({ icon, t, d }: { icon: React.ReactNode; t: string; d: string }) {
  return (
    <li className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left">
      <span className="text-gold">{icon}</span>
      <span>
        <span className="block text-sm font-medium">{t}</span>
        <span className="text-xs text-cream/60">{d}</span>
      </span>
    </li>
  );
}
