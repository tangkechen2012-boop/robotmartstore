import { describe, it, expect } from "vitest";
import {
  COLLECTION_HANDLES,
  collectionPathForProductType,
  collectionRedirectPath,
  legacyProductPath,
} from "./seoRoutes";

describe("legacy product URL resolution", () => {
  it.each(COLLECTION_HANDLES)("never redirects collection %s even on a product handle collision", handle => {
    expect(legacyProductPath(`/products/${handle}`, handle)).toBeNull();
  });
  it("resolves a verified product to the singular canonical path", () => {
    expect(legacyProductPath("/products/unitree-g1-humanoid-robot", "unitree-g1-humanoid-robot")).toBe("/product/unitree-g1-humanoid-robot");
  });
  it("preserves verified used product aliases", () => {
    expect(legacyProductPath("/products/used-unitree-g1-humanoid-robot", "used-unitree-g1-humanoid-robot")).toBe("/product/used-unitree-g1-humanoid-robot");
  });
  it("does not redirect an unknown or draft handle without a verified destination", () => {
    expect(legacyProductPath("/products/unitree-g1")).toBeNull();
  });
  it("does not treat unknown collection aliases as products", () => {
    expect(legacyProductPath("/collections/unitree-g1-humanoid-robot", "unitree-g1-humanoid-robot")).toBeNull();
  });
});

describe("canonical catalog paths", () => {
  it("links AI brain products to their category immediately before pre-owned", () => {
    expect(collectionPathForProductType("Robot AI Brain")).toBe(
      "/products/robot-ai-brains",
    );
    expect(collectionPathForProductType("", ["cat:robot-ai-brains"])).toBe(
      "/products/robot-ai-brains",
    );
    expect(COLLECTION_HANDLES.slice(-3)).toEqual([
      "robot-accessories",
      "robot-ai-brains",
      "pre-owned",
    ]);
  });
  it.each(COLLECTION_HANDLES)("keeps /products/%s canonical", (slug) => {
    expect(collectionRedirectPath(`/products/${slug}`)).toBeNull();
    expect(collectionRedirectPath(`/collections/${slug}`)).toBe(`/products/${slug}`);
  });

  it.each([
    ["robotic-arms", "robotic-arms-and-hands"],
    ["toy-robots", "consumer-robots"],
    ["dexterous-hand", "robotic-arms-and-hands"],
    ["humanoid-robot", "humanoid-robots"],
    ["quadruped-robot", "quadruped-robots"],
    ["accessory", "robot-accessories"],
  ])("reserves %s for its new collection", (slug, target) => {
    for (const prefix of ["products", "collections"]) {
      expect(collectionRedirectPath(`/${prefix}/${slug}`)).toBe(`/products/${target}`);
    }
    expect(legacyProductPath(`/products/${slug}`, slug)).toBeNull();
    expect(collectionRedirectPath(`/products/${target}`)).toBeNull();
  });

  it.each([
    "/checkout", "/checkouts", "/account", "/account/robotic-arms",
    "/policies/robotic-arms", "/policies/privacy-policy", "/checkouts/humanoid-robot",
    "/products/robotic-arms-kit", "/collections/accessories", "/collections/constructor",
    "/collections/__proto__", "/products/toString", "/products/robotic-arms/example",
  ])("leaves %s alone", (path) => {
    expect(collectionRedirectPath(path)).toBeNull();
  });
});
