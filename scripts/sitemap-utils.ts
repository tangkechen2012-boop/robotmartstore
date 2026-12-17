import { collectionRedirectPath } from "../src/lib/seoRoutes";
import { isHiddenUsedHandle, isLegacyUsedHandle } from "../src/lib/condition";

export interface SitemapEntry {
  path: string;
  changefreq?: string;
  priority?: string;
  lastmod?: string | undefined;
}

export function productLastmod(updatedAt?: string): string | undefined {
  if (!updatedAt || !/^\d{4}-\d{2}-\d{2}T/.test(updatedAt) || !Number.isFinite(Date.parse(updatedAt))) return undefined;
  return new Date(updatedAt).toISOString();
}

/** Retired pages that redirect and must never be listed. */
export const RETIRED_PATHS: ReadonlySet<string> = new Set(["/request-quote"]);

export function canonicalEntries(entries: SitemapEntry[]): SitemapEntry[] {
  const unique = new Map<string, SitemapEntry>();
  for (const entry of entries) {
    const path = collectionRedirectPath(entry.path) ?? entry.path.replace(/^\/collections\//, "/products/");
    // Canonical pages only: never query-string URLs (e.g. ?condition=used) or retired pages.
    if (path.includes("?") || RETIRED_PATHS.has(path)) continue;
    if (!unique.has(path)) unique.set(path, { ...entry, path });
  }
  return [...unique.values()];
}

const escapeXml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export function renderSitemap(entries: SitemapEntry[], baseUrl: string): string {
  const urls = canonicalEntries(entries).map(e => [
    "  <url>",
    `    <loc>${escapeXml(baseUrl + e.path)}</loc>`,
    e.lastmod ? `    <lastmod>${escapeXml(e.lastmod)}</lastmod>` : null,
    e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
    e.priority ? `    <priority>${e.priority}</priority>` : null,
    "  </url>",
  ].filter(Boolean).join("\n")).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
/** Merged legacy used listings (301) and hidden stale used listings (302) never appear in the sitemap. */
export function sitemapProducts<T extends { handle: string }>(products: T[]): T[] {
  return products.filter((p) => !isLegacyUsedHandle(p.handle) && !isHiddenUsedHandle(p.handle));
}

export interface ProductRecord { handle: string; updatedAt?: string }

/**
 * Builds the sitemap from fetched products and writes it. If fetching fails, nothing is written,
 * so the existing checked-in sitemap stays as the fallback. Returns the entry count, or null.
 */
export async function generateSitemap(opts: {
  fetchProducts: () => Promise<ProductRecord[]>;
  write: (xml: string) => void;
  staticEntries: SitemapEntry[];
  baseUrl: string;
}): Promise<number | null> {
  let products: ProductRecord[];
  try {
    products = await opts.fetchProducts();
  } catch (err) {
    console.warn("sitemap: preserving existing file because product fetch failed", err);
    return null;
  }
  const productEntries: SitemapEntry[] = sitemapProducts(products).map((p) => ({
    path: `/product/${p.handle}`,
    changefreq: "weekly",
    priority: "0.7",
    // Shopify's product-specific update time, never build or generation time.
    lastmod: productLastmod(p.updatedAt),
  }));
  const all = canonicalEntries([...opts.staticEntries, ...productEntries]);
  opts.write(renderSitemap(all, opts.baseUrl));
  return all.length;
}
