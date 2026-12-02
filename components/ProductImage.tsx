import { img, srcSet } from "@/lib/products";

/** Responsive WebP (640 / 1200) with fixed square size, so nothing jumps while loading. */
export function ProductImage({
  base,
  alt,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  className = "",
}: {
  base: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <img
      src={img(base, 640)}
      srcSet={srcSet(base)}
      sizes={sizes}
      alt={alt}
      width={1200}
      height={1200}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      className={className}
    />
  );
}
