import { describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { isRedirect } from "@tanstack/react-router";
import { readFileSync } from "fs";
import { resolve } from "path";
import {
  HIDDEN_USED_HANDLES, LEGACY_USED_REDIRECTS, LISTING_LIMIT, selectListingVariant, withoutHiddenProducts,
  type ListingProduct,
} from "@/lib/condition";
import { applyFilters, EMPTY_FILTERS } from "@/components/CollectionFilterSidebar";
import { loadCollection, redirectLegacyUsed } from "@/lib/collectionRouteData";
import { generateSitemap, sitemapProducts } from "../../scripts/sitemap-utils";
import type { ShopifyProduct } from "@/lib/shopify";

const HIDDEN = [
  "noetix-n2-humanoid-robot-used-grade-b",
  "unitree-go2-air-quadruped-robot-used-grade-b",
  "unitree-go1-pro-quadruped-robot-used-grade-b",
  "deep-robotics-lite3-quadruped-robot-used-grade-b",
  "unitree-4d-lidar-l1-used-accessory",
  "unitree-go2-charging-station-used-accessory",
  "linkerbot-linker-hand-o6-dexterous-robot-hand-used",
];

const variant = (id: string, amount: string, opts: Array<[string, string]>, available = true) => ({
  node: {
    id, title: opts.map((o) => o[1]).join(" / "), price: { amount, currencyCode: "USD" }, availableForSale: available,
    selectedOptions: opts.map(([name, value]) => ({ name, value })),
  },
});
// Fixture amounts are arbitrary test data, not store prices.
const merged = (usedFirst = false): ListingProduct => {
  const n = variant("gid://v/new", "300.00", [["Condition", "New"]]);
  const u = variant("gid://v/used", "200.00", [["Condition", "Used"]]);
  return { handle: "robot-x", options: [{ name: "Condition", values: ["New", "Used"] }], variants: { edges: usedFirst ? [u, n] : [n, u] } };
};
const sized: ListingProduct = {
  handle: "sensor-y",
  options: [{ name: "Size", values: ["Large", "Medium", "Small"] }],
  variants: { edges: [variant("gid://v/l", "30.00", [["Size", "Large"]]), variant("gid://v/m", "20.00", [["Size", "Medium"]])] },
};
const asEdge = (node: ListingProduct) => ({ node: { ...node, tags: node.tags ?? [], vendor: "", title: node.handle } }) as unknown as ShopifyProduct;

describe("shared listing selector", () => {
  it("defaults a merged product to New even when Used is first, with matching price and link", () => {
    const s = selectListingVariant(merged(true));
    expect(s.variant?.id).toBe("gid://v/new");
    expect(s.price?.amount).toBe("300.00");
    expect(s.path).toBe("/product/robot-x");
    expect(s.isUsed).toBe(false);
  });
  it("selects the Used variant for preferUsed and keeps ?condition=used", () => {
    const s = selectListingVariant(merged(), { preferUsed: true });
    expect(s.variant?.id).toBe("gid://v/used");
    expect(s.priceAmount).toBe(200);
    expect(s.path).toBe("/product/robot-x?condition=used");
  });
  it("uses the product page's first variant otherwise and flags multi-size products for a choice", () => {
    const s = selectListingVariant(sized);
    expect(s.variant?.id).toBe("gid://v/l");
    expect(s.priceAmount).toBe(30);
    expect(s.needsChoice).toBe(true);
    expect(selectListingVariant(merged()).needsChoice).toBe(false);
  });
  it("has no variant (no quick-add) when Shopify returns none", () => {
    const s = selectListingVariant({ handle: "empty", variants: { edges: [] } });
    expect(s.variant).toBeNull();
    expect(s.availableForSale).toBe(false);
  });
  it("filters the Used grid on the Used price and condition", () => {
    const list = [asEdge(merged())];
    expect(applyFilters(list, { ...EMPTY_FILTERS, maxPrice: "250" }, true)).toHaveLength(1);
    expect(applyFilters(list, { ...EMPTY_FILTERS, maxPrice: "250" }, false)).toHaveLength(0);
    expect(applyFilters(list, { ...EMPTY_FILTERS, conditions: ["used"] }, true)).toHaveLength(1);
  });
});

describe("hidden stale used listings", () => {
  it("is exactly the approved set, separate from the seven merged redirects", () => {
    expect([...HIDDEN_USED_HANDLES].sort()).toEqual([...HIDDEN].sort());
    expect(Object.keys(LEGACY_USED_REDIRECTS)).toHaveLength(7);
    for (const h of HIDDEN) expect(LEGACY_USED_REDIRECTS[h]).toBeUndefined();
  });
  it("302s each hidden handle on /product, /products and /collections to /products/pre-owned", async () => {
    for (const h of HIDDEN) {
      for (const run of [
        () => redirectLegacyUsed(h),
        () => loadCollection(new QueryClient(), h, { pathname: `/products/${h}` }),
        () => loadCollection(new QueryClient(), h, { pathname: `/collections/${h}` }),
      ]) {
        try {
          await run();
          throw new Error("expected redirect");
        } catch (e) {
          expect(isRedirect(e)).toBe(true);
          if (isRedirect(e)) {
            expect(e.options.href).toBe("/products/pre-owned");
            expect(e.status).toBe(302);
          }
        }
      }
    }
  });
  it("does not match other handles that merely contain 'used'", () => {
    expect(() => redirectLegacyUsed("unitree-go2-pro-used-grade-a")).not.toThrow();
    expect(() => redirectLegacyUsed("linkerbot-linker-hand-o6-dexterous-robot-hand")).not.toThrow();
  });
  it("drops hidden handles from listings", () => {
    const edges = [...HIDDEN, "robot-x"].map((handle) => ({ node: { handle } }));
    expect(withoutHiddenProducts(edges).map((e) => e.node.handle)).toEqual(["robot-x"]);
  });
  it("uses a common listing limit large enough for the catalog", () => {
    expect(LISTING_LIMIT).toBe(100);
    for (const f of ["src/routes/products.index.tsx", "src/pages/CollectionPage.tsx"]) {
      expect(readFileSync(resolve(f), "utf8")).not.toMatch(/useShopifyProducts\(48|productsQueryOptions\(48/);
    }
  });
});

describe("sitemap exclusions", () => {
  const legacy = Object.keys(LEGACY_USED_REDIRECTS);
  it("generator drops hidden and merged handles, retired pages and query URLs", async () => {
    let xml = "";
    const count = await generateSitemap({
      fetchProducts: async () => [...HIDDEN, ...legacy, "robot-x"].map((handle) => ({ handle, updatedAt: "2026-01-02T03:04:05Z" })),
      write: (x) => { xml = x; },
      staticEntries: [{ path: "/" }, { path: "/request-quote" }, { path: "/product/robot-x?condition=used" }],
      baseUrl: "https://www.robotmart.store",
    });
    expect(count).toBe(2);
    expect(xml).toContain("/product/robot-x</loc>");
    expect(xml).toContain("<lastmod>2026-01-02T03:04:05.000Z</lastmod>");
    for (const h of [...HIDDEN, ...legacy]) expect(xml).not.toContain(`/product/${h}<`);
    expect(xml).not.toContain("request-quote");
    expect(xml).not.toContain("?condition");
    expect(sitemapProducts([{ handle: "robot-x" }, ...HIDDEN.map((handle) => ({ handle }))])).toEqual([{ handle: "robot-x" }]);
  });
  it("writes nothing when the product fetch fails", async () => {
    let written = false;
    const count = await generateSitemap({
      fetchProducts: async () => { throw new Error("offline"); },
      write: () => { written = true; },
      staticEntries: [{ path: "/" }],
      baseUrl: "https://www.robotmart.store",
    });
    expect(count).toBeNull();
    expect(written).toBe(false);
  });
  it("checked-in static sitemap excludes the same handles", () => {
    const xml = readFileSync(resolve("public/sitemap.xml"), "utf8");
    for (const h of [...HIDDEN, ...legacy]) expect(xml).not.toContain(`/product/${h}<`);
    expect(xml).not.toContain("request-quote");
    expect(xml).not.toContain("?condition");
    expect(xml).toContain("/products/pre-owned</loc>");
  });
});
