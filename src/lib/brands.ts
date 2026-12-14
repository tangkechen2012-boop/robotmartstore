import type { ShopifyProduct } from "@/lib/shopify";

export interface CatalogBrand { name: string; count: number }

/** Vendors of the products currently listed in Shopify, A–Z, with their product counts. */
export function catalogBrands(products: ShopifyProduct[]): CatalogBrand[] {
  const counts = new Map<string, number>();
  for (const p of products) {
    const name = (p.node.vendor || "").trim();
    if (name) counts.set(name, (counts.get(name) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
}

export const brandLetter = (name: string) => {
  const c = (name[0] ?? "").toUpperCase();
  return /[A-Z]/.test(c) ? c : "#";
};
