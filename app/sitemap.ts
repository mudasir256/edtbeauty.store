import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${site.url}/`, priority: 1 },
    { url: `${site.url}/shop/`, priority: 0.8 },
    ...products.map((p) => ({ url: `${site.url}/products/${p.slug}/`, priority: p.hero ? 0.9 : 0.7 })),
  ];
}
