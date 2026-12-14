/** Collection routes take precedence over legacy Shopify product URLs. */
export const COLLECTION_HANDLES = [
  "humanoid-robots", "quadruped-robots", "robot-accessories",
  "robotic-arms", "toy-robots", "pre-owned",
];

export function legacyProductPath(pathname: string, productHandle?: string): string | null {
  const slug = /^\/products\/([^/]+)\/?$/.exec(pathname)?.[1];
  if (!slug || COLLECTION_HANDLES.includes(slug) || slug !== productHandle) return null;
  return `/product/${productHandle}`;
}
/** "View all" destination for a product type. Explicit only: never derived from the type string. */
const COLLECTION_BY_PRODUCT_TYPE: Readonly<Record<string, string>> = {
  "Humanoid Robot": "/products/humanoid-robots",
  "Quadruped Robot": "/products/quadruped-robots",
  "Dexterous Hand": "/products/robot-accessories",
  Accessory: "/products/robot-accessories",
};

export function collectionPathForProductType(productType?: string | null): string {
  const key = (productType || "").trim();
  return Object.prototype.hasOwnProperty.call(COLLECTION_BY_PRODUCT_TYPE, key) ? COLLECTION_BY_PRODUCT_TYPE[key]! : "/products";
}

/** Exactly four old /collections/<singular> addresses, sent temporarily (302) to the live collection. */
export const LEGACY_COLLECTION_ALIASES: Readonly<Record<string, string>> = {
  "humanoid-robot": "/products/humanoid-robots",
  "quadruped-robot": "/products/quadruped-robots",
  "dexterous-hand": "/products/robot-accessories",
  accessory: "/products/robot-accessories",
};

export function legacyCollectionAlias(slug: string): string | null {
  return Object.prototype.hasOwnProperty.call(LEGACY_COLLECTION_ALIASES, slug) ? LEGACY_COLLECTION_ALIASES[slug]! : null;
}
