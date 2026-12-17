import { describe, expect, it } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import { collectionPathForProductType, legacyCollectionAlias, LEGACY_COLLECTION_ALIASES } from "@/lib/seoRoutes";
import { getDisplaySku } from "@/lib/sku";
import { brandLetter, catalogBrands } from "@/lib/brands";
import { HOME_FAQS, homeFaqSchema } from "@/content/homeFaqs";
import type { ShopifyProduct } from "@/lib/shopify";

describe("related products View all destination", () => {
  it("uses only the explicit product type map", () => {
    expect(collectionPathForProductType("Humanoid Robot")).toBe("/products/humanoid-robots");
    expect(collectionPathForProductType("Quadruped Robot")).toBe("/products/quadruped-robots");
    expect(collectionPathForProductType("Dexterous Hand")).toBe("/products/robotic-arms-and-hands");
    expect(collectionPathForProductType("Accessory")).toBe("/products/robot-accessories");
    expect(collectionPathForProductType("AI Robot Dogs")).toBe("/products/quadruped-robots");
    expect(collectionPathForProductType("Unknown Robot")).toBe("/products");
    expect(collectionPathForProductType("Test Product")).toBe("/products");
    expect(collectionPathForProductType("")).toBe("/products");
    expect(collectionPathForProductType(undefined)).toBe("/products");
  });
  it.each([
    ["Humanoid AI Robots", "humanoid-robots"],
    ["Humanoid Robot Platform", "humanoid-robots"],
    ["Robotic Arm", "robotic-arms-and-hands"],
    ["Robot Hand", "robotic-arms-and-hands"],
    ["Robot Gripper", "robotic-arms-and-hands"],
    ["Robot Accessory", "robot-accessories"],
    ["Robot Sensor", "robot-accessories"],
    ["Sensors", "robot-accessories"],
    ["Desktop Companion Robot", "consumer-robots"],
    ["Companion Robot", "consumer-robots"],
    ["Camera Robot", "consumer-robots"],
    ["Robot Vacuum", "consumer-robots"],
    ["Automatic Litter Box", "consumer-robots"],
  ])("links %s to %s", (type, handle) => {
    expect(collectionPathForProductType(type)).toBe(`/products/${handle}`);
  });

  it("keeps the old Accessory type from misrouting grippers and arms", () => {
    for (const tag of ["Category_RoboticArm", "Accessory_Gripper"]) {
      expect(collectionPathForProductType("Accessory", ["Category_Accessories", tag])).toBe("/products/robotic-arms-and-hands");
    }
    expect(collectionPathForProductType("Accessory", ["cat:consumer-robots"])).toBe("/products/consumer-robots");
    expect(collectionPathForProductType("constructor")).toBe("/products");
  });

  it("never synthesizes a /collections URL from the product type in the product page", () => {
    const src = readFileSync(resolve("src/pages/ProductDetail.tsx"), "utf8");
    expect(src).not.toMatch(/\/collections\/\$\{/);
    expect(src).not.toContain("/brands#");
  });
});

describe("legacy collection aliases", () => {
  it("covers exactly the four singular addresses", () => {
    expect(LEGACY_COLLECTION_ALIASES).toEqual({
      "humanoid-robot": "/products/humanoid-robots",
      "quadruped-robot": "/products/quadruped-robots",
      "dexterous-hand": "/products/robotic-arms-and-hands",
      accessory: "/products/robot-accessories",
    });
  });
  it("ignores unrelated or unknown slugs", () => {
    for (const s of ["humanoid-robots", "accessories", "robot", "constructor", "toString", "humanoid-robot-x"]) {
      expect(legacyCollectionAlias(s)).toBeNull();
    }
  });
});

describe("SKU display", () => {
  it("shows a real SKU and hides GIDs and empty values", () => {
    expect(getDisplaySku(" UT-GO2-PRO ")).toBe("UT-GO2-PRO");
    expect(getDisplaySku("gid://shopify/ProductVariant/123")).toBeNull();
    expect(getDisplaySku("")).toBeNull();
    expect(getDisplaySku("   ")).toBeNull();
    expect(getDisplaySku(null)).toBeNull();
  });
});

describe("brands from the live catalog", () => {
  it("lists each current vendor once, A–Z, with counts", () => {
    const p = (vendor: string) => ({ node: { vendor } }) as unknown as ShopifyProduct;
    expect(catalogBrands([p("Unitree"), p("agibot"), p("Unitree"), p(" ")])).toEqual([
      { name: "agibot", count: 1 },
      { name: "Unitree", count: 2 },
    ]);
    expect(brandLetter("agibot")).toBe("A");
    expect(brandLetter("3D Co")).toBe("#");
  });
});

describe("homepage FAQ", () => {
  it("structured data mirrors the visible FAQ entries", () => {
    expect(homeFaqSchema.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(HOME_FAQS.map((f) => [f.q, f.a]));
  });
});
