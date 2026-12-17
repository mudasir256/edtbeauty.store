import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { ProductView } from "@/components/ProductView";
import { getProduct, img, products } from "@/lib/products";
import { productDescription, productLd, productTitle, productUrl } from "@/lib/seo";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const title = productTitle(product);
  const description = productDescription(product);
  const image = { url: img(product.images[0], 1200), width: 1200, height: 1200, alt: product.name };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: productUrl(product) },
    openGraph: { title, description, url: productUrl(product), type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  return (
    <>
      <JsonLd data={productLd(product)} />
      <ProductView product={product} />
    </>
  );
}
