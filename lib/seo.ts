/**
 * Search-engine data for Google (schema.org JSON-LD). Only facts the site already states:
 * ratings and reviews appear only from real ones in `reviews` (lib/products.ts).
 */
import { img, type Product } from "./products";
import { site, socials } from "./site";

const abs = (path: string) => new URL(path, site.url).toString();
export const productUrl = (p: Product) => `/products/${p.slug}/`;

/** One title per product that matches how people search in Pakistan: "<product> price in Pakistan". */
export function productTitle(p: Product) {
  return `${p.name} Price in Pakistan | Edit Beauty`;
}

export function productDescription(p: Product) {
  const from = p.packages[0];
  const text =
    `${p.name} by Edit Beauty Dubai, now in Pakistan. ${from.label} Rs ${from.price.toLocaleString("en-PK")}` +
    ` · cash on delivery · free delivery all over Pakistan. ${p.tagline}.`;
  return text.length <= 165 ? text : text.slice(0, 162).replace(/\s+\S*$/, "") + "…";
}

const organization = {
  "@type": "Organization",
  "@id": `${site.url}/#org`,
  name: "Edit Beauty Pakistan",
  url: `${site.url}/`,
  logo: abs("/brand/logo.png"),
  sameAs: ["https://edtbeauty.com", ...socials.map((s) => s.url)],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: `+${site.whatsapp}`,
    areaServed: "PK",
    availableLanguage: ["en", "ur"],
  },
};

export function siteLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        name: "Edit Beauty Pakistan",
        url: `${site.url}/`,
        inLanguage: "en-PK",
        publisher: { "@id": `${site.url}/#org` },
      },
    ],
  };
}

const shipping = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: site.deliveryFee, currency: site.currency },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 5, unitCode: "DAY" },
  },
};

export function productLd(p: Product) {
  const url = abs(productUrl(p));
  const prices = p.packages.map((x) => x.price);
  // Google star ratings use confirmed buyers only (Google's review-snippet rules).
  const rated = p.reviews.filter((r) => r.verified);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: p.name,
        description: p.description,
        image: p.images.slice(0, 4).map((b) => abs(img(b, 1200))),
        sku: p.slug,
        category: p.category,
        brand: { "@type": "Brand", name: p.vendor },
        url,
        ...(rated.length
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: (rated.reduce((s, r) => s + (r.rating ?? 5), 0) / rated.length).toFixed(1),
                reviewCount: rated.length,
              },
              review: rated.slice(0, 10).map((r) => ({
                "@type": "Review",
                author: { "@type": "Person", name: r.name },
                reviewBody: r.text,
                reviewRating: { "@type": "Rating", ratingValue: r.rating ?? 5, bestRating: 5 },
                ...(r.date ? { datePublished: r.date } : {}),
              })),
            }
          : {}),
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: site.currency,
          lowPrice: Math.min(...prices),
          highPrice: Math.max(...prices),
          offerCount: p.packages.length,
          offers: p.packages.map((x) => ({
            "@type": "Offer",
            name: `${p.shortName} · ${x.label}`,
            price: x.price,
            priceCurrency: site.currency,
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            url,
            seller: { "@id": `${site.url}/#org` },
            shippingDetails: shipping,
          })),
        },
      },
      breadcrumbs([
        ["Home", "/"],
        ["Shop", "/shop/"],
        [p.shortName, productUrl(p)],
      ]),
    ],
  };
}

export function shopLd(list: Product[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "Edit Beauty Pakistan collection",
        itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(productUrl(p)), name: p.name })),
      },
      breadcrumbs([
        ["Home", "/"],
        ["Shop", "/shop/"],
      ]),
    ],
  };
}

function breadcrumbs(items: [string, string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}
