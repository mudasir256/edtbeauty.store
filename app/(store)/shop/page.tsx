import { ProductCard } from "@/components/ProductCard";
import { ShopFilter } from "@/components/ShopFilter";
import { products } from "@/lib/products";

const counts: Record<string, number> = { All: products.length };
for (const p of products) counts[p.category] = (counts[p.category] || 0) + 1;

export const metadata = {
  title: "Shop the collection",
  description: "Edit Beauty skincare, hair and wellness — cash on delivery across Pakistan.",
};

export default function ShopPage() {
  return (
    <main>
      <section className="bg-cream py-12 text-center sm:py-20">
        <p className="eyebrow">The collection</p>
        <h1 className="mt-4 font-display text-5xl sm:text-6xl">
          Shop our <span className="font-serif italic text-gold-deep">ritual</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl px-4 text-stone">
          The same Edit Beauty range from our Dubai store — now with cash on delivery across Pakistan.
        </p>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-20">
        <ShopFilter counts={counts}>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        </ShopFilter>
      </section>
    </main>
  );
}
