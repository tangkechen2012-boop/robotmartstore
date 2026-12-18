/** Canonical storefront handles, in Products menu order. */
export const COLLECTION_LABELS = {
  "humanoid-robots": "Humanoid Robots",
  "quadruped-robots": "Quadruped Robots",
  "robotic-arms-and-hands": "Robotic Arms & Hands",
  "consumer-robots": "Consumer Robots",
  "robot-accessories": "Robot Accessories & Parts",
  "robot-ai-brains": "Robot AI Brains",
  "pre-owned": "Pre-Owned Inventory",
} as const;

export type CollectionHandle = keyof typeof COLLECTION_LABELS;
export const COLLECTION_HANDLES = Object.keys(COLLECTION_LABELS) as CollectionHandle[];

export function isCollectionHandle(slug: string): slug is CollectionHandle {
  return Object.prototype.hasOwnProperty.call(COLLECTION_LABELS, slug);
}

/** Explicit "View all" mapping. Keep old types working throughout the tag rollout. */
export const COLLECTION_BY_PRODUCT_TYPE: Readonly<Record<string, CollectionHandle>> = {
  "Humanoid Robot": "humanoid-robots",
  "Humanoid AI Robots": "humanoid-robots",
  "Humanoid Robot Platform": "humanoid-robots",
  "Quadruped Robot": "quadruped-robots",
  "AI Robot Dogs": "quadruped-robots",
  "Robotic Arm": "robotic-arms-and-hands",
  "Dexterous Hand": "robotic-arms-and-hands",
  "Robot Hand": "robotic-arms-and-hands",
  "Robot Gripper": "robotic-arms-and-hands",
  "Companion Robot": "consumer-robots",
  "Desktop Companion Robot": "consumer-robots",
  "Camera Robot": "consumer-robots",
  "Robot Vacuum": "consumer-robots",
  "AI Cleaning Robots": "consumer-robots",
  "Automatic Litter Box": "consumer-robots",
  "Automatic Litter Boxes": "consumer-robots",
  "Robot Accessory": "robot-accessories",
  "Robot Sensor": "robot-accessories",
  Accessory: "robot-accessories",
  Sensors: "robot-accessories",
  "Robot AI Brain": "robot-ai-brains",
};

export const LEGACY_ARM_TAGS: readonly string[] = ["Category_RoboticArm", "Accessory_Manipulator", "Accessory_Gripper"];

export function productCollection(productType?: string | null, tags: readonly string[] = []): CollectionHandle | null {
  const tagged = tags.find((t) => t.startsWith("cat:"))?.slice(4);
  if (tagged) return isCollectionHandle(tagged) ? tagged : null;
  const key = (productType || "").trim();
  if (key === "Accessory" && LEGACY_ARM_TAGS.some((tag) => tags.includes(tag))) return "robotic-arms-and-hands";
  return Object.prototype.hasOwnProperty.call(COLLECTION_BY_PRODUCT_TYPE, key) ? COLLECTION_BY_PRODUCT_TYPE[key]! : null;
}

export function collectionPathForProductType(productType?: string | null, tags?: readonly string[]): string {
  const handle = productCollection(productType, tags);
  return handle ? `/products/${handle}` : "/products";
}

/** Four legacy singular collection slugs, each pointing directly at the final URL. */
export const LEGACY_COLLECTION_ALIASES: Readonly<Record<string, string>> = {
  "humanoid-robot": "/products/humanoid-robots",
  "quadruped-robot": "/products/quadruped-robots",
  "dexterous-hand": "/products/robotic-arms-and-hands",
  accessory: "/products/robot-accessories",
};

export function legacyCollectionAlias(slug: string): string | null {
  return Object.prototype.hasOwnProperty.call(LEGACY_COLLECTION_ALIASES, slug) ? LEGACY_COLLECTION_ALIASES[slug]! : null;
}

/** Only exact catalog paths redirect. Shopify's manual handles remain untouched. */
export function collectionRedirectPath(pathname: string): string | null {
  const match = /^\/(products|collections)\/([^/]+)\/?$/.exec(pathname);
  const slug = match?.[2];
  if (!slug) return null;
  if (slug === "robotic-arms") return "/products/robotic-arms-and-hands";
  if (slug === "toy-robots") return "/products/consumer-robots";
  if (match[1] === "collections") {
    if (isCollectionHandle(slug)) return `/products/${slug}`;
    // The smart collections use distinct handles where manual collections already exist.
    if (slug === "catalog-humanoid-robots") return "/products/humanoid-robots";
    if (slug === "catalog-quadruped-robots") return "/products/quadruped-robots";
    if (slug === "catalog-robot-accessories") return "/products/robot-accessories";
  }
  return legacyCollectionAlias(slug);
}

// Bookmarked accessory filters predate the move of hands to their own group.
// "joint" and "other" spanned several groups and have no single replacement.
const OLD_ACCESSORY_FILTERS = new Map<string, [CollectionHandle, string]>([
  ["battery", ["robot-accessories", "power"]],
  ["controller", ["robot-accessories", "controllers"]],
  ["foot", ["robot-accessories", "protection"]],
  ["dexterous-hand", ["robotic-arms-and-hands", "dexterous-hands"]],
]);

export function collectionRedirectUrl(pathname: string, search: string): string | null {
  const target = collectionRedirectPath(pathname);
  if (search && (target ?? pathname).replace(/\/$/, "") === "/products/robot-accessories") {
    const params = new URLSearchParams(search);
    const replacement = OLD_ACCESSORY_FILTERS.get(params.get("category") ?? "");
    if (replacement) {
      const [handle, group] = replacement;
      params.set("category", group);
      return `/products/${handle}?${params}`;
    }
  }
  return target ? target + search : null;
}

export function legacyProductPath(pathname: string, productHandle?: string): string | null {
  const slug = /^\/products\/([^/]+)\/?$/.exec(pathname)?.[1];
  if (!slug || isCollectionHandle(slug) || collectionRedirectPath(pathname) || slug !== productHandle) return null;
  return `/product/${productHandle}`;
}
