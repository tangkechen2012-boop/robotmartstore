import { describe, expect, it } from "vitest";
import { COLLECTION_HANDLES, COLLECTION_LABELS, type CollectionHandle } from "./seoRoutes";
import {
  COLLECTION_DESCRIPTIONS,
  TAG_COLLECTION_QUERIES,
  SUBCATEGORIES,
  collectionProducts,
  relatedProductsQuery,
  subcategoryFor,
} from "./catalogCollections";
import type { ShopifyProduct } from "./shopify";

function product(productType: string, tags: string[], handle = "sample"): ShopifyProduct {
  const values = tags.includes("Has_Used_Variant") ? ["New", "Used"] : ["New"];
  const price = { amount: "1", currencyCode: "USD" };
  return {
    node: {
      id: handle, title: handle, description: "", handle, productType, tags, vendor: "Unitree Robotics",
      images: { edges: [] }, priceRange: { minVariantPrice: price },
      options: [{ name: "Condition", values }],
      variants: {
        edges: values.map((value) => ({
          node: {
            id: value, title: value, price, availableForSale: true, selectedOptions: [{ name: "Condition", value }],
          },
        })),
      },
    },
  };
}

// These are the exact OR clauses sent as Storefront products(query: ...).
function matches(handle: CollectionHandle, { node }: ShopifyProduct) {
  return TAG_COLLECTION_QUERIES[handle].split(" OR ").some((clause) => {
    const [, key, value] = /^(tag|product_type):'?([^']+)'?$/.exec(clause) ?? [];
    if (!value) throw new Error(`Unexpected clause ${clause}`);
    return key === "tag" ? node.tags.includes(value) : node.productType === value;
  });
}

describe("storefront category rollout", () => {
  it.each(COLLECTION_HANDLES)(
    "%s has a quoted classification tag and a fallback",
    (slug) => {
      const tag = slug === "pre-owned" ? "subcat:pre-owned" : `cat:${slug}`;
      expect(TAG_COLLECTION_QUERIES[slug]).toContain(`tag:'${tag}' OR `);
      // The owner supplied a longer catalog description for Robot AI Brains;
      // its separate meta description uses Seo's existing truncation.
      if (slug !== "robot-ai-brains")
        expect(COLLECTION_DESCRIPTIONS[slug].length).toBeLessThanOrEqual(160);
      expect(COLLECTION_DESCRIPTIONS[slug]).not.toMatch(
        /price|warranty|made.to.order|dut(y|ies)|quote|authorized reseller/i,
      );
    },
  );

  it("has unique metadata for all category pages", () => {
    expect(new Set(Object.values(COLLECTION_LABELS)).size).toBe(COLLECTION_HANDLES.length);
    expect(new Set(Object.values(COLLECTION_DESCRIPTIONS)).size).toBe(COLLECTION_HANDLES.length);
  });

  it("classifies AI brains by tag or product type without second-level filters", () => {
    expect(COLLECTION_DESCRIPTIONS["robot-ai-brains"]).toBe(
      "Browse AI compute modules and embodied AI controllers for robots, including the Seeed Studio reComputer Robotics J3011, J4012 and J5012, the NVIDIA Jetson AGX Thor Developer Kit and the D-Robotics RDK S100.",
    );
    const typed = product("Robot AI Brain", []);
    const tagged = product("", ["cat:robot-ai-brains"]);
    for (const item of [typed, tagged]) {
      expect(COLLECTION_HANDLES.filter((slug) => matches(slug, item))).toEqual([
        "robot-ai-brains",
      ]);
      expect(collectionProducts("robot-ai-brains", [item])).toEqual([item]);
      expect(relatedProductsQuery(item.node)).toBe(
        TAG_COLLECTION_QUERIES["robot-ai-brains"],
      );
      expect(subcategoryFor("robot-ai-brains", item)).toBeUndefined();
    }
    expect(SUBCATEGORIES["robot-ai-brains"]).toEqual({});
  });

  it.each([
    ["Humanoid AI Robots", "Humanoid Robot", [], "humanoid-robots", "other-humanoids"],
    ["Humanoid Robot Platform", "Humanoid Robot", ["G1-D"], "humanoid-robots", "unitree-g1"],
    ["Humanoid Robot", "Humanoid Robot", ["H1-2"], "humanoid-robots", "unitree-h"],
    ["Humanoid Robot", "Humanoid Robot", ["R1"], "humanoid-robots", "unitree-r1"],
    ["AI Robot Dogs", "Quadruped Robot", ["family companion"], "quadruped-robots", "robot-dogs"],
    ["Desktop Companion Robot", "Companion Robot", [], "consumer-robots", "companion-robots"],
    ["Companion Robot", "Companion Robot", ["Camera Robot"], "consumer-robots", "companion-robots"],
    ["Camera Robot", "Camera Robot", [], "consumer-robots", "camera-robots"],
    ["Sensors", "Robot Sensor", ["Category_Accessories"], "robot-accessories", "sensors"],
    ["Accessory", "Robot Accessory", ["Accessory_Remote"], "robot-accessories", "controllers"],
    ["Accessory", "Robot Accessory", ["Accessory_Mount"], "robot-accessories", "mounts"],
    ["Accessory", "Robot Accessory", ["Accessory_Battery"], "robot-accessories", "power"],
    ["Accessory", "Robot Accessory", ["Accessory_Shell"], "robot-accessories", "protection"],
    ["Accessory", "Robotic Arm", ["Category_Accessories", "Category_RoboticArm"], "robotic-arms-and-hands", "robotic-arms"],
    ["Accessory", "Robot Gripper", ["Category_Accessories", "Accessory_Gripper"], "robotic-arms-and-hands", "grippers"],
    ["Dexterous Hand", "Dexterous Hand", ["Category_Accessories"], "robotic-arms-and-hands", "dexterous-hands"],
  ] satisfies [string, string, string[], CollectionHandle, string][])(
    "keeps %s → %s in one group with either change first (%j)",
    (oldType, newType, tags, handle, group) => {
      for (const type of [oldType, newType]) {
        for (const added of [[], [`cat:${handle}`, `subcat:${group}`]]) {
          const item = product(type, [...tags, ...added]);
          expect(COLLECTION_HANDLES.filter((slug) => matches(slug, item))).toEqual([handle]);
          expect(collectionProducts(handle, [item])).toEqual([item]);
          expect(relatedProductsQuery(item.node)).toBe(TAG_COLLECTION_QUERIES[handle]);
          expect(subcategoryFor(handle, item)).toBe(group);
        }
      }
    },
  );

  it("lets the explicit type tag override stale fields and hides test records", () => {
    const item = product("Humanoid Robot", ["cat:consumer-robots", "subcat:camera-robots"]);
    const internal = product("Humanoid Robot", ["cat:internal-test"]);
    expect(collectionProducts("humanoid-robots", [item, internal])).toEqual([]);
    expect(collectionProducts("consumer-robots", [item])).toEqual([item]);
    expect(subcategoryFor("consumer-robots", item)).toBe("camera-robots");
  });

  it("requires a real used selection and ignores merged redirects and stale listings", () => {
    const mixed = product("Quadruped Robot", ["Has_Used_Variant", "cat:quadruped-robots", "subcat:pre-owned"]);
    const newOnly = product("Quadruped Robot", ["subcat:pre-owned"]);
    const hidden = product("Quadruped Robot", ["Condition_Used"], "unitree-go1-pro-quadruped-robot-used-grade-b");
    const merged = product("Quadruped Robot", ["Condition_Used"], "used-unitree-go2-quadruped-robot-dog");
    expect(collectionProducts("pre-owned", [mixed, newOnly, hidden, merged])).toEqual([mixed]);
    expect(collectionProducts("quadruped-robots", [mixed, hidden, merged])).toEqual([mixed]);
    expect(subcategoryFor("pre-owned", mixed)).toBe("quadruped-robots");
    for (const tag of ["Has_Used_Variant", "Condition_Used", "subcat:pre-owned"]) {
      expect(matches("pre-owned", product("Humanoid Robot", [tag]))).toBe(true);
    }
  });
});
