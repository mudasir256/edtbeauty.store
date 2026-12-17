import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(); // build time = when prices or copy last changed
  return [
    { url: `${site.url}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/shop/`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    ...products.map((p) => ({
      url: `${site.url}/products/${p.slug}/`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: p.hero ? 0.9 : 0.7,
      images: p.images.slice(0, 3).map((b) => `${site.url}${b}-1200.webp`),
    })),
  ];
}
