import { describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { isNotFound, isRedirect } from "@tanstack/react-router";
import { loadCollection, redirectLegacyUsed } from "./collectionRouteData";
import type { ShopifyProduct } from "@/lib/shopify";
import { collectionQueryOptions, productByHandleQueryOptions, productsQueryOptions } from "@/hooks/useShopifyProducts";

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
  it("renders a known collection handle even if a product shares the handle", async () => {
    const qc = client();
    qc.setQueryData(collectionQueryOptions("humanoid-robots").queryKey, () => ({ title: "Humanoid", description: "", handle: "humanoid-robots", products: [] as ShopifyProduct[] }));
    qc.setQueryData(productByHandleQueryOptions("humanoid-robots").queryKey, { handle: "humanoid-robots" });
    expect(await outcome(() => loadCollection(qc, "humanoid-robots", { pathname: "/products/humanoid-robots" }))).toEqual({ kind: "render" });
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

  it("never redirects the pre-owned collection", async () => {
    const qc = client();
    qc.setQueryData(productsQueryOptions(50, "tag:Condition_Used OR tag:Has_Used_Variant").queryKey, () => [] as ShopifyProduct[]);
    expect(await outcome(() => loadCollection(qc, "pre-owned", { pathname: "/products/pre-owned" }))).toEqual({ kind: "render" });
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
