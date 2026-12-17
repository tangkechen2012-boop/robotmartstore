import { describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { isNotFound, isRedirect } from "@tanstack/react-router";
import { loadCollection, redirectLegacyUsed } from "./collectionRouteData";
import type { ShopifyProduct } from "@/lib/shopify";
import { LISTING_LIMIT } from "./condition";
import { TAG_COLLECTION_QUERIES } from "./catalogCollections";
import { COLLECTION_HANDLES, LEGACY_COLLECTION_ALIASES } from "./seoRoutes";
import { productByHandleQueryOptions, productsQueryOptions } from "@/hooks/useShopifyProducts";

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

async function outcome(fn: () => Promise<unknown>) {
  try {
    await fn();
    return { kind: "render" as const };
  } catch (e) {
    if (isRedirect(e)) return { kind: "redirect" as const, href: e.options.href, status: e.status };
    if (isNotFound(e)) return { kind: "notFound" as const };
    throw e;
  }
}

describe("collection vs legacy product routing", () => {
  it.each(COLLECTION_HANDLES)("prefetches the same tag query as the %s page, even on a product collision", async (slug) => {
    const qc = client();
    const ensure = vi.spyOn(qc, "ensureQueryData");
    const key = productsQueryOptions(LISTING_LIMIT, TAG_COLLECTION_QUERIES[slug]).queryKey;
    qc.setQueryData(key, () => [] as ShopifyProduct[]);
    qc.setQueryData(productByHandleQueryOptions(slug).queryKey, { handle: slug });
    expect(await outcome(() => loadCollection(qc, slug, { pathname: `/products/${slug}` }))).toEqual({ kind: "render" });
    expect(ensure).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ queryKey: key }));
    expect(qc.getQueryCache().getAll()).toHaveLength(2);
    expect(qc.getQueryState(key)?.status).toBe("success");
  });

  it.each([
    ["battery", "robot-accessories", "power"],
    ["controller", "robot-accessories", "controllers"],
    ["foot", "robot-accessories", "protection"],
    ["dexterous-hand", "robotic-arms-and-hands", "dexterous-hands"],
  ])("preserves old accessory bookmarks for %s in a single hop", async (old, target, group) => {
    const qc = client();
    for (const pathname of ["/products/robot-accessories", "/collections/robot-accessories", "/collections/accessory"]) {
      const slug = pathname.split("/").at(-1)!;
      const searchStr = `?category=${old}&sort=price-asc&ref=old`;
      const href = `/products/${target}?category=${group}&sort=price-asc&ref=old`;
      expect(await outcome(() => loadCollection(qc, slug, { pathname, searchStr })))
        .toEqual({ kind: "redirect", href, status: 301 });
    }
    expect(qc.getQueryCache().getAll()).toHaveLength(0);
  });

  it.each([
    ...COLLECTION_HANDLES.map((slug) => [`/collections/${slug}`, `/products/${slug}`] as const),
    ...Object.entries(LEGACY_COLLECTION_ALIASES).map(([slug, href]) => [`/collections/${slug}`, href] as const),
    ["/collections/robotic-arms", "/products/robotic-arms-and-hands"],
    ["/products/robotic-arms", "/products/robotic-arms-and-hands"],
    ["/collections/toy-robots", "/products/consumer-robots"],
    ["/products/toy-robots", "/products/consumer-robots"],
    ["/collections/catalog-humanoid-robots", "/products/humanoid-robots"],
    ["/collections/catalog-quadruped-robots", "/products/quadruped-robots"],
    ["/collections/catalog-robot-accessories", "/products/robot-accessories"],
  ] as const)("301s %s directly to %s without querying products", async (pathname, target) => {
    const qc = client();
    const slug = pathname.split("/").at(-1)!;
    const result = await outcome(() => loadCollection(qc, slug, { pathname, searchStr: "?ref=old%20url&sort=price-asc" }));
    expect(result).toEqual({ kind: "redirect", href: target + "?ref=old%20url&sort=price-asc", status: 301 });
    expect(qc.getQueryCache().getAll()).toHaveLength(0);
  });

  it("301-redirects /products/<real product handle> to /product/<handle> keeping the query", async () => {
    const qc = client();
    qc.setQueryData(productByHandleQueryOptions("unitree-go2-quadruped-robot-dog").queryKey, { handle: "unitree-go2-quadruped-robot-dog" });
    expect(
      await outcome(() => loadCollection(qc, "unitree-go2-quadruped-robot-dog", { pathname: "/products/unitree-go2-quadruped-robot-dog", searchStr: "?ref=x" })),
    ).toEqual({ kind: "redirect", href: "/product/unitree-go2-quadruped-robot-dog?ref=x", status: 301 });
  });

  it("returns not found for a slug that is neither a collection nor a product", async () => {
    const qc = client();
    qc.setQueryData(productByHandleQueryOptions("nope-xyz").queryKey, null);
    expect(await outcome(() => loadCollection(qc, "nope-xyz", { pathname: "/products/nope-xyz" }))).toEqual({ kind: "notFound" });
  });

  it("301s a legacy used handle under /products/ straight to the new product with condition=used", async () => {
    const qc = client();
    qc.setQueryData(productByHandleQueryOptions("used-unitree-go2-quadruped-robot-dog").queryKey, { handle: "used-unitree-go2-quadruped-robot-dog" });
    expect(await outcome(() => loadCollection(qc, "used-unitree-go2-quadruped-robot-dog", { pathname: "/products/used-unitree-go2-quadruped-robot-dog" })))
      .toEqual({ kind: "redirect", href: "/product/unitree-go2-quadruped-robot-dog?condition=used", status: 301 });
  });
});

describe("legacy used product redirects (/product/$handle)", () => {
  it("301s a legacy used product handle even if it still exists in Shopify", async () => {
    expect(await outcome(async () => redirectLegacyUsed("unitree-h2-humanoid-robot-used-grade-b")))
      .toEqual({ kind: "redirect", href: "/product/unitree-h2-humanoid-robot?condition=used", status: 301 });
  });
  it("leaves standalone used listings and new products alone", async () => {
    expect(await outcome(async () => redirectLegacyUsed("unitree-go2-air-used"))).toEqual({ kind: "render" });
    expect(await outcome(async () => redirectLegacyUsed("unitree-h2-humanoid-robot"))).toEqual({ kind: "render" });
  });
});
