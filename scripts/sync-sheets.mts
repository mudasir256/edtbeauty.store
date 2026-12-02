/**
 * Copies prices from lib/products.ts + lib/site.ts into sheets/Code.gs,
 * so the Apps Script checks totals against the same catalogue the site shows.
 * Run: npm run sync:sheets   (then paste Code.gs into Apps Script and redeploy)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { products } from "../lib/products.ts";
import { site } from "../lib/site.ts";

const file = new URL("../sheets/Code.gs", import.meta.url);
const src = readFileSync(file, "utf8");

const catalog: Record<string, unknown> = {};
for (const p of products) {
  const packages: Record<string, { label: string; qty: number; price: number }> = {};
  for (const k of p.packages) packages[k.id] = { label: k.label, qty: k.qty, price: k.price };
  catalog[p.slug] = { name: p.name, packages };
}

const block = [
  "// @@CATALOG_START",
  `var CATALOG = ${JSON.stringify(catalog, null, 2)};`,
  `var DELIVERY_FEE = ${site.deliveryFee};`,
  `var FREE_DELIVERY_FROM = ${site.freeDeliveryFrom};`,
  "// @@CATALOG_END",
].join("\n");

const re = /\/\/ @@CATALOG_START[\s\S]*?\/\/ @@CATALOG_END/;
if (!re.test(src)) throw new Error("Catalog markers not found in sheets/Code.gs");
writeFileSync(file, src.replace(re, block));
console.log(`Synced ${products.length} products into sheets/Code.gs`);
