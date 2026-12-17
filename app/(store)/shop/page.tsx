import { ProductCard } from "@/components/ProductCard";
import { JsonLd } from "@/components/JsonLd";
import { ShopFilter } from "@/components/ShopFilter";
import { products } from "@/lib/products";
import { shopLd } from "@/lib/seo";

const counts: Record<string, number> = { All: products.length };
for (const p of products) counts[p.category] = (counts[p.category] || 0) + 1;

export const metadata = {
  title: { absolute: "Shop Skincare & Hair Care in Pakistan | Edit Beauty" },
  description:
    "Shop Edit Beauty in Pakistan: GlutaWhite night cream, Moroccan face mask, hair oil, men's de-tan & KAMIRA gold care. Cash on delivery, free delivery.",
  alternates: { canonical: "/shop/" },
  openGraph: {
    title: "Shop Edit Beauty Pakistan",
    description: "Premium skincare from Edit Beauty Dubai. Cash on delivery, free delivery all over Pakistan.",
    url: "/shop/",
    siteName: "Edit Beauty Pakistan",
    locale: "en_PK",
    type: "website",
    images: [{ url: "/products/glutawhite/2-1200.webp", width: 1200, height: 1200, alt: "The Edit Beauty collection" }],
  },
};

export default function ShopPage() {
  return (
    <main>
      <JsonLd data={shopLd(products)} />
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
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        </ShopFilter>
      </section>
    </main>
  );
}
