import { readFileSync } from "node:fs";
import { COLLECTION_HANDLES } from "./seoRoutes";
import { describe, it, expect } from "vitest";
import { canonicalEntries, productLastmod, sitemapProducts } from "../../scripts/sitemap-utils";

describe("sitemap rules", () => {
  it("retains only the canonical products collection URL", () => {
    expect(canonicalEntries([{ path: "/products/humanoid-robots" }, { path: "/collections/humanoid-robots" }, { path: "/products/humanoid-robots" }])).toEqual([{ path: "/products/humanoid-robots" }]);
  });
  it("uses the product-specific Shopify update timestamp unchanged", () => {
    expect(productLastmod("2026-11-24T04:14:00Z")).toBe("2026-11-24T04:14:00.000Z");
  });
  it("never fabricates a current-date fallback for missing timestamps", () => {
    expect(productLastmod()).toBeUndefined();
  });
  it("rejects invalid timestamps", () => {
    expect(productLastmod("not-a-date")).toBeUndefined();
  });
  it("skips merged legacy used product handles and keeps everything else", () => {
    expect(sitemapProducts([{ handle: "used-unitree-g1-humanoid-robot" }, { handle: "unitree-g1-humanoid-robot" }, { handle: "unitree-go2-air-used" }]))
      .toEqual([{ handle: "unitree-g1-humanoid-robot" }, { handle: "unitree-go2-air-used" }]);
  });
});

describe("category sitemap", () => {
  it("folds aliases and retired collection paths into one URL per category", () => {
    const entries = [
      "/products/robotic-arms", "/collections/robotic-arms", "/collections/dexterous-hand",
      "/products/robotic-arms-and-hands", "/collections/toy-robots", "/products/toy-robots",
      "/collections/catalog-robot-accessories", "/collections/accessory", "/collections/humanoid-robot",
      "/collections/quadruped-robot", "/collections/pre-owned", "/products/pre-owned?sort=title-asc",
      "/products/robot-ai-brains",
    ].map((path) => ({ path }));
    expect(canonicalEntries(entries).map((entry) => entry.path).sort())
      .toEqual(COLLECTION_HANDLES.map((slug) => `/products/${slug}`).sort());
  });

  it("ships the same canonical category set as the generator", () => {
    const xml = readFileSync("public/sitemap.xml", "utf8");
    const paths = [...xml.matchAll(/<loc>https:\/\/www\.robotmart\.store([^<]+)<\/loc>/g)].map((m) => m[1]!);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.filter((path) => path.startsWith("/products/")).sort())
      .toEqual(COLLECTION_HANDLES.map((slug) => `/products/${slug}`).sort());
    expect(paths.some((path) => path.startsWith("/collections/") || path.includes("?"))).toBe(false);
    expect(paths).toContain("/brands");
    expect(paths).toContain("/policies/privacy-policy");
  });
});
