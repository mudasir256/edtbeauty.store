/**
 * Single source of truth for products, packages and prices.
 *
 * After changing any price or package here, run:
 *   npm run sync:sheets
 * It copies the price table into sheets/Code.gs, so Apps Script can check
 * every order total on the server (a visitor cannot change the price).
 */
import { customerReviews } from "./reviews.ts";

export type Package = {
  id: string;
  label: string;
  qty: number;
  price: number;
  compareAt: number;
  badge?: string;
};

export type Category = "Face" | "Hair" | "Men" | "Wellness";

export const categories: { id: Category; label: string; blurb: string; image: string }[] = [
  { id: "Face", label: "Face care", blurb: "Night cream, mask & luxury care", image: "/products/glutawhite/2" },
  { id: "Hair", label: "Hair", blurb: "Organic elixir oil", image: "/products/hair-oil/1" },
  { id: "Men", label: "For him", blurb: "De-tan for face & body", image: "/products/niconi/1" },
  { id: "Wellness", label: "Wellness", blurb: "Herbal daily formula", image: "/products/rubina/1" },
];

export type Review = {
  name: string;
  city: string;
  text: string;
  /** 1–5 as the customer gave it. Default 5. */
  rating?: number;
  /** Customer photo in public/reviews/, e.g. "/reviews/gluta-ayesha.webp". Only with the customer's permission. */
  photo?: string;
  /** When it was written, e.g. "2026-11-02". */
  date?: string;
  /** Where it came from, e.g. "Dubai store" for a review imported from edtbeauty.com. */
  source?: string;
  /** true only for a confirmed buyer (e.g. matched to a delivered order). Shows the "Verified buyer" tag. */
  verified?: boolean;
};

export type Product = {
  slug: string;
  name: string;
  shortName: string;
  vendor: string;
  tag: string;
  category: Category;
  hero: boolean;
  tagline: string;
  description: string;
  bestFor: string;
  sizeNote: string;
  /** Base paths without size: "/products/glutawhite/1" → -640.webp / -1200.webp */
  images: string[];
  benefits: string[];
  ingredients: { name: string; note: string }[];
  howTo: string[];
  packages: Package[];
  /**
   * Add reviews in lib/reviews.ts, not here. Only real reviews from real customers (with their permission).
   * The reviews section stays hidden while a product has none.
   */
  reviews: Review[];
  disclaimer?: string;
};

export const products: Product[] = [
  {
    slug: "glutawhite-advance-night-cream",
    name: "GlutaWhite Advance Night Cream",
    shortName: "GlutaWhite Night Cream",
    vendor: "Edit Beauty",
    tag: "Bestseller",
    category: "Face",
    hero: true,
    tagline: "Your overnight radiance ritual",
    sizeNote: "30g jar · overnight ritual",
    bestFor: "All skin types · evening use",
    description:
      "Wake up to skin that feels smoother, well-hydrated and refreshed. A rich overnight moisturizer with glutathione, niacinamide and hyaluronic acid, made to support hydration and help improve the look of dullness and uneven-looking tone while you rest.",
    images: [
      "/products/glutawhite/1",
      "/products/glutawhite/2",
      "/products/glutawhite/3",
      "/products/glutawhite/4",
      "/products/glutawhite/5",
      "/products/glutawhite/6",
    ],
    benefits: [
      "More radiant-looking skin with consistent nightly use",
      "Helps soften the look of dullness and uneven tone",
      "Overnight hydration with hyaluronic acid",
      "Smoother, more refined-looking texture",
      "Supports the skin’s natural moisture barrier",
      "Gentle enough for nightly use on all skin types",
    ],
    ingredients: [
      {
        name: "Glutathione",
        note: "An antioxidant known for supporting a brighter, more even-looking tone.",
      },
      {
        name: "Niacinamide",
        note: "Helps refine the look of texture and soften dullness.",
      },
      {
        name: "Hyaluronic acid",
        note: "Attracts and holds moisture so skin feels comfortable overnight.",
      },
      {
        name: "Vitamin C & retinol",
        note: "Support the look of renewal and a more rested complexion.",
      },
    ],
    howTo: [
      "Cleanse your face and pat dry.",
      "Each evening, take a pea-sized amount.",
      "Massage gently over face and neck, avoiding the eye area.",
      "Leave on overnight and rinse as usual in the morning.",
      "Use nightly as part of a steady routine. Use SPF during the day.",
    ],
    packages: [
      { id: "1", label: "1 Jar", qty: 1, price: 2250, compareAt: 2999 },
      {
        id: "2",
        label: "2 Jars",
        qty: 2,
        price: 4250,
        compareAt: 5998,
        badge: "Most loved",
      },
      {
        id: "3",
        label: "3 Jars",
        qty: 3,
        price: 5999,
        compareAt: 8997,
        badge: "Best value",
      },
    ],
    reviews: [],
    disclaimer:
      "Cosmetic product. Results vary from person to person. Patch-test first if your skin is sensitive. Retinol can increase sun sensitivity — use SPF in the day.",
  },
  {
    slug: "organic-moroccan-face-mask",
    name: "Edit Beauty 100% Organic Moroccan Face Mask",
    shortName: "Moroccan Face Mask",
    vendor: "Edit Beauty",
    tag: "Organic",
    category: "Face",
    hero: false,
    tagline: "Ten minutes, twice a week",
    sizeNote: "100g jar · twice weekly",
    bestFor: "Oily, combination and normal skin",
    description:
      "Pure Moroccan blue powder and clay, milled into a fine mask that deeply cleanses and helps clear the look of excess oil. Ten minutes, twice a week — skin looks fresher, smoother and naturally radiant.",
    images: [
      "/products/mask/1",
      "/products/mask/2",
      "/products/mask/3",
      "/products/mask/4",
      "/products/mask/5",
    ],
    benefits: [
      "Deeply cleanses and helps draw out impurities",
      "Helps reduce the look of excess oil and shine",
      "Gently smooths and refines skin texture",
      "Leaves skin looking fresh and naturally radiant",
      "No preservatives, parabens or fragrance",
    ],
    ingredients: [
      { name: "Moroccan blue powder", note: "Traditional cleansing ritual ingredient." },
      { name: "Natural clay", note: "Helps lift surface impurities and oil." },
    ],
    howTo: [
      "Mix a spoon of powder with water or rose water into a smooth paste.",
      "Apply a thin layer, avoiding eyes and lips.",
      "Leave for 8–10 minutes, then rinse with lukewarm water.",
      "Use twice a week and follow with moisturizer.",
    ],
    packages: [
      { id: "1", label: "1 Jar (100g)", qty: 1, price: 1999, compareAt: 2999 },
      {
        id: "2",
        label: "2 Jars",
        qty: 2,
        price: 3299,
        compareAt: 5998,
        badge: "Save more",
      },
      {
        id: "3",
        label: "3 Jars",
        qty: 3,
        price: 4499,
        compareAt: 8997,
        badge: "Best value",
      },
    ],
    reviews: [],
  },
  {
    slug: "hair-nourishing-elixir-oil",
    name: "Edit Beauty Hair Nourishing Elixir Oil",
    shortName: "Hair Elixir Oil",
    vendor: "Edit Beauty",
    tag: "Hair",
    category: "Hair",
    hero: false,
    tagline: "Shine you can see",
    sizeNote: "Organic oil with onion & vitamin E",
    bestFor: "All hair types",
    description:
      "A lightweight organic elixir with onion and vitamin E that conditions the scalp and smooths every strand without weighing hair down. Shine you can see, softness you can feel.",
    images: [
      "/products/hair-oil/1",
      "/products/hair-oil/4",
      "/products/hair-oil/5",
      "/products/hair-oil/6",
      "/products/hair-oil/2",
      "/products/hair-oil/3",
    ],
    benefits: [
      "Helps reduce dryness-related breakage",
      "Nourishes the scalp as part of a weekly ritual",
      "Revives the look of dull hair with natural shine",
      "Lightweight and non-greasy — absorbs easily",
    ],
    ingredients: [
      { name: "Onion extract", note: "A classic in traditional hair care rituals." },
      { name: "Vitamin E", note: "Conditions and adds softness from root to tip." },
    ],
    howTo: [
      "Warm a few drops between your palms.",
      "Massage into scalp and lengths as a pre-wash or overnight treatment.",
      "Use 2–3 times a week. Wash as usual.",
    ],
    packages: [
      { id: "1", label: "1 Bottle", qty: 1, price: 1699, compareAt: 2499 },
      {
        id: "2",
        label: "2 Bottles",
        qty: 2,
        price: 2999,
        compareAt: 4998,
        badge: "Most loved",
      },
      {
        id: "3",
        label: "3 Bottles",
        qty: 3,
        price: 4199,
        compareAt: 7497,
        badge: "Best value",
      },
    ],
    reviews: [],
  },
  {
    slug: "niconi-men-enzyme-detan",
    name: "NICONI MEN Enzyme De-Tan Pack – Face & Body (250g)",
    shortName: "NICONI MEN De-Tan",
    vendor: "NICONI",
    tag: "Men",
    category: "Men",
    hero: false,
    tagline: "After the sun, for him",
    sizeNote: "250g · face & body",
    bestFor: "Men’s grooming · sun-exposed skin",
    description:
      "An enzyme de-tan pack made for men’s face and body. Helps lift surface impurities so skin feels cleaner, fresher and smoother after rinse.",
    images: [
      "/products/niconi/1",
      "/products/niconi/5",
      "/products/niconi/2",
      "/products/niconi/3",
      "/products/niconi/4",
    ],
    benefits: [
      "Made for men’s face and body",
      "Helps cleanse dull, sun-exposed skin",
      "Leaves skin feeling fresh and smooth",
      "Generous 250g pack",
    ],
    ingredients: [
      { name: "Enzyme blend", note: "Supports a cleaner, fresher-looking surface." },
      { name: "Botanical extracts", note: "Papaya, aloe and tea plant leaves." },
    ],
    howTo: [
      "Apply to clean, damp skin as directed on the pack.",
      "Leave for the time stated on the packaging.",
      "Rinse thoroughly. Avoid the eye area.",
    ],
    packages: [
      { id: "1", label: "1 Pack (250g)", qty: 1, price: 2199, compareAt: 2999 },
      {
        id: "2",
        label: "2 Packs",
        qty: 2,
        price: 3999,
        compareAt: 5998,
        badge: "Save more",
      },
    ],
    reviews: [],
  },
  {
    slug: "kamira-gold-caviar-serum",
    name: "KAMIRA Gold & Caviar Serum",
    shortName: "Gold & Caviar Serum",
    vendor: "KAMIRA",
    tag: "Luxury",
    category: "Face",
    hero: false,
    tagline: "Liquid gold, in a few drops",
    sizeNote: "Silky serum · morning or night",
    bestFor: "Dull, dehydrated-looking skin",
    description:
      "A silky, fast-absorbing serum with a subtle golden shimmer. A few drops hydrate and illuminate, leaving a fresher, smoother-looking complexion that layers beautifully under cream.",
    images: ["/products/kamira-serum/1"],
    benefits: [
      "Lightweight, fast-absorbing texture",
      "Leaves skin looking luminous",
      "Helps skin look smoother and more refined",
      "Layers under KAMIRA Gold & Caviar Cream",
    ],
    ingredients: [
      { name: "Gold & caviar complex", note: "A luxury finish with a soft, luminous look." },
    ],
    howTo: [
      "After cleansing, apply 2–3 drops to face and neck.",
      "Press in until absorbed.",
      "Follow with moisturizer.",
    ],
    packages: [{ id: "1", label: "1 Serum", qty: 1, price: 8999, compareAt: 11999 }],
    reviews: [],
  },
  {
    slug: "kamira-gold-caviar-cream",
    name: "KAMIRA Gold & Caviar Cream",
    shortName: "Gold & Caviar Cream",
    vendor: "KAMIRA",
    tag: "Luxury",
    category: "Face",
    hero: false,
    tagline: "The velvet last step",
    sizeNote: "Velvety cream · morning or night",
    bestFor: "Dry to normal skin",
    description:
      "A rich, velvety moisturiser inspired by two of the most precious names in luxury skincare. It melts in, leaving skin feeling soft, supple and visibly smoother.",
    images: ["/products/kamira-cream/1"],
    benefits: [
      "Rich, deeply hydrating texture",
      "Supports a healthy-looking glow",
      "Helps skin look smoother and more refined",
      "A luxurious last step in the ritual",
    ],
    ingredients: [
      { name: "Gold & caviar complex", note: "A cushiony cream with a radiant finish." },
    ],
    howTo: ["Apply after serum, morning or evening.", "Massage until the cream melts in."],
    packages: [{ id: "1", label: "1 Cream", qty: 1, price: 10999, compareAt: 13999 }],
    reviews: [],
  },
  {
    slug: "by-rubina-weightless-solution",
    name: "By Rubina Weightless Solution – Natural Herbal Formula",
    shortName: "Weightless Solution",
    vendor: "By Rubina",
    tag: "Wellness",
    category: "Wellness",
    hero: false,
    tagline: "A herbal addition to your daily routine",
    sizeNote: "Herbal powder · daily use",
    bestFor: "Adults with an active lifestyle",
    description:
      "A natural herbal formula made to complement balanced nutrition and an active routine. Made with herbal ingredients and presented as a simple addition to your daily wellness habits.",
    images: ["/products/rubina/1"],
    benefits: [
      "Natural herbal formula",
      "Made with herbal ingredients",
      "Supports healthy digestion as part of a balanced diet",
      "Designed to complement an active lifestyle",
    ],
    ingredients: [{ name: "Herbal blend", note: "See the pack for the full ingredient list." }],
    howTo: [
      "Use as directed on the pack.",
      "Pair with balanced meals, water and daily activity.",
    ],
    packages: [
      { id: "1", label: "1 Jar", qty: 1, price: 2499, compareAt: 3499 },
      {
        id: "2",
        label: "2 Jars",
        qty: 2,
        price: 4499,
        compareAt: 6998,
        badge: "Save more",
      },
    ],
    reviews: [],
    disclaimer:
      "Food supplement, not a medicine. Not for pregnant or breastfeeding women or anyone under 18. Ask your doctor before use if you have a medical condition or take medication. Results depend on diet and activity.",
  },
];

// Reviews you add in lib/reviews.ts are attached to their product here.
for (const p of products) p.reviews = [...p.reviews, ...(customerReviews[p.slug] ?? [])];

export const heroProduct = products.find((p) => p.hero)!;

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function img(base: string, size: 640 | 1200 = 1200) {
  return `${base}-${size}.webp`;
}

export function srcSet(base: string) {
  return `${base}-640.webp 640w, ${base}-1200.webp 1200w`;
}
