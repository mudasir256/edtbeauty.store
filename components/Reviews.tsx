import { existsSync } from "node:fs";
import { join } from "node:path";
import { img, type Product } from "@/lib/products";
import { site, waLink } from "@/lib/site";
import { IconStar, IconWhatsApp } from "./Icons";
import { ReviewSlider } from "./ReviewSlider";

/** Customer reviews as a slider (reviews come from lib/reviews.ts). Renders nothing until the product has reviews. */
export function Reviews({ product }: { product: Product }) {
  // A photo path whose file is missing from public/ would show a broken image: fall back to the product picture.
  const list = product.reviews.map((r) =>
    r.photo && !existsSync(join(process.cwd(), "public", r.photo)) ? { ...r, photo: undefined } : r,
  );
  if (!list.length) return null;
  const avg = list.reduce((s, r) => s + (r.rating ?? 5), 0) / list.length;
  return (
    <section id="reviews" className="overflow-hidden bg-cream py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="eyebrow text-center">Reviews</p>
        <h2 className="mt-3 text-center font-display text-4xl sm:text-5xl">From our customers</h2>
        <div className="mt-5 flex items-center justify-center gap-3 text-sm text-stone">
          <span className="flex gap-0.5" role="img" aria-label={`${avg.toFixed(1)} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <IconStar key={i} className={`h-5 w-5 ${i < Math.round(avg) ? "text-gold" : "text-ink/15"}`} />
            ))}
          </span>
          <span>
            <span className="font-semibold text-ink">{avg.toFixed(1)}</span> · {list.length} review{list.length > 1 ? "s" : ""}
          </span>
        </div>

        <ReviewSlider reviews={list} thumb={img(product.images[0], 640)} productName={product.shortName} />

        <p className="mt-8 text-center text-sm text-stone">
          Bought {product.shortName}?{" "}
          <a
            href={waLink(site.whatsapp, `Hello, I would like to share a review of ${product.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-leaf underline underline-offset-4"
          >
            <IconWhatsApp className="h-4 w-4" /> Send us your review and photo
          </a>
        </p>
      </div>
    </section>
  );
}
