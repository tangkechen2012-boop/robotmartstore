import { isHiddenUsedHandle, isLegacyUsedHandle, selectListingVariant } from "./condition";
import {
  COLLECTION_BY_PRODUCT_TYPE,
  LEGACY_ARM_TAGS,
  productCollection,
  type CollectionHandle,
} from "./seoRoutes";
import type { ShopifyProduct } from "./shopify";

export const COLLECTION_DESCRIPTIONS: Record<CollectionHandle, string> = {
  "humanoid-robots": "Compare humanoid robots for teaching, research and industrial work. Browse the Unitree G1, H and R1 families alongside models from other manufacturers.",
  "quadruped-robots": "Explore four-legged robots, including the Unitree Go2. Compare robot dogs for movement research and companionship.",
  "robotic-arms-and-hands": "Browse robotic arms, dexterous hands and grippers for reaching, grasping and handling objects. Filter by the part you need for your project.",
  "consumer-robots": "Meet family robots and camera robots. Explore models for checking in on pets and filming at home or on the move.",
  "robot-accessories": "Find batteries, controllers, mounts, protective parts and sensors for robots. Check the platform and model named in each listing.",
  "robot-ai-brains":
    "Browse AI compute modules and embodied AI controllers for robots, including the Seeed Studio reComputer Robotics J3011, J4012 and J5012, the NVIDIA Jetson AGX Thor Developer Kit and the D-Robotics RDK S100.",
  "pre-owned": "Browse robots with a used option. Each listing opens the matching product with its used configuration selected.",
};

// Quote the entire tag value, including its colon. Old and normalized types cover
// both rollout orders. Generic Accessory and Category_Accessories also include
// the Z1 and G1 gripper, so only unambiguous legacy tags are used for those rows.
function typeQuery(handle: Exclude<CollectionHandle, "pre-owned">, legacyTags: readonly string[] = []) {
  return [
    `tag:'cat:${handle}'`,
    ...Object.entries(COLLECTION_BY_PRODUCT_TYPE)
      .filter(([type, target]) => target === handle && type !== "Accessory")
      .map(([type]) => `product_type:'${type}'`),
    ...legacyTags.map((tag) => `tag:${tag}`),
  ].join(" OR ");
}

export const TAG_COLLECTION_QUERIES: Record<CollectionHandle, string> = {
  "humanoid-robots": typeQuery("humanoid-robots"),
  "quadruped-robots": typeQuery("quadruped-robots"),
  "robotic-arms-and-hands": typeQuery("robotic-arms-and-hands", LEGACY_ARM_TAGS),
  "consumer-robots": typeQuery("consumer-robots"),
  "robot-accessories": typeQuery("robot-accessories", [
    "Accessory_Battery", "Accessory_Remote", "Accessory_Mount", "Accessory_Protection", "Accessory_Shell", "Accessory_Footwear",
  ]),
  "pre-owned": "tag:'subcat:pre-owned' OR tag:Condition_Used OR tag:Has_Used_Variant",
  "robot-ai-brains": typeQuery("robot-ai-brains"),
};

// Related products use the same group as "View all", including types that
// currently have only one listing, such as Robotic Arm and Robot Gripper.
export function relatedProductsQuery(product?: { productType?: string | null; tags?: string[] } | null) {
  const handle = productCollection(product?.productType, product?.tags);
  if (handle) return TAG_COLLECTION_QUERIES[handle];
  return product?.productType ? `product_type:${JSON.stringify(product.productType)}` : undefined;
}

export function collectionProducts(handle: CollectionHandle, products: ShopifyProduct[]) {
  const preferUsed = handle === "pre-owned";
  return products.filter(({ node }) => {
    if (isHiddenUsedHandle(node.handle) || isLegacyUsedHandle(node.handle)) return false;
    const selection = selectListingVariant(node, { preferUsed });
    if (preferUsed) return selection.isUsed && selection.variant !== null;
    // The primary tag wins over stale type or accessory tags in the OR query.
    return !selection.isUsed && productCollection(node.productType, node.tags) === handle;
  });
}

/** Second-level filters live on the canonical page. Empty groups never get links. */
export const SUBCATEGORIES: Record<CollectionHandle, Record<string, string>> = {
  "robot-ai-brains": {},
  "humanoid-robots": {
    "unitree-g1": "Unitree G1 series",
    "unitree-h": "Unitree H series",
    "unitree-r1": "Unitree R1 series",
    "other-humanoids": "Other humanoids",
  },
  "quadruped-robots": { "robot-dogs": "Robot dogs" },
  "robotic-arms-and-hands": {
    "robotic-arms": "Robotic arms",
    "dexterous-hands": "Dexterous hands",
    grippers: "Grippers",
  },
  "consumer-robots": {
    "companion-robots": "Companion robots",
    "camera-robots": "Camera robots",
    "home-care": "Home care",
  },
  "robot-accessories": {
    power: "Batteries & power",
    controllers: "Controllers",
    mounts: "Mounts",
    protection: "Covers & protection",
    sensors: "Sensors",
  },
  "pre-owned": {
    "humanoid-robots": "Humanoid robots",
    "quadruped-robots": "Quadruped robots",
    "robotic-arms-and-hands": "Arms & hands",
    "consumer-robots": "Consumer robots",
    "robot-accessories": "Accessories & parts",
  },
};

export function subcategoryFor(handle: CollectionHandle, { node }: ShopifyProduct): string | undefined {
  const { tags, productType } = node;
  if (handle === "pre-owned") return productCollection(productType, tags) ?? undefined;
  const group = Object.keys(SUBCATEGORIES[handle]).find((key) => tags.includes(`subcat:${key}`));
  if (group) return group;

  // Exact legacy signals for the transition. A model name in a title alone
  // doesn't establish brand or accessory compatibility.
  switch (handle) {
    case "humanoid-robots":
      if (node.vendor === "Unitree Robotics") {
        if (tags.includes("G1") || tags.includes("G1-D")) return "unitree-g1";
        if (tags.includes("R1")) return "unitree-r1";
        if (tags.some((t) => ["H1", "H1-2", "H2"].includes(t))) return "unitree-h";
      }
      return "other-humanoids";
    case "quadruped-robots":
      return "robot-dogs";
    case "robotic-arms-and-hands":
      if (productType === "Robot Gripper" || tags.includes("Accessory_Gripper")) return "grippers";
      if (productType === "Robotic Arm" || LEGACY_ARM_TAGS.some((tag) => tags.includes(tag))) return "robotic-arms";
      if (productType === "Dexterous Hand" || productType === "Robot Hand") return "dexterous-hands";
      break;
    case "consumer-robots":
      if (productType === "Camera Robot") return "camera-robots";
      if (productType === "Companion Robot" || productType === "Desktop Companion Robot") return "companion-robots";
      if (["AI Cleaning Robots", "Robot Vacuum", "Automatic Litter Boxes", "Automatic Litter Box"].includes(productType)) return "home-care";
      break;
    case "robot-accessories":
      if (tags.includes("Accessory_Battery") || tags.includes("Charging Station")) return "power";
      if (tags.includes("Accessory_Remote")) return "controllers";
      if (tags.includes("Accessory_Mount")) return "mounts";
      if (tags.some((t) => ["Accessory_Protection", "Accessory_Footwear", "Accessory_Shell"].includes(t))) return "protection";
      if (productType === "Sensors" || productType === "Robot Sensor") return "sensors";
      break;
  }
  return undefined;
}
