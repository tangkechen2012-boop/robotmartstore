/** Condition helpers for products that carry New/Used as a Shopify "Condition" option. */
export type Condition = "new" | "used";

type OptionLike = { name: string; value: string };
type VariantLike = { selectedOptions?: OptionLike[] | null };
type ProductOptionsLike = { options?: Array<{ name: string; values: string[] }> | null };

const isConditionName = (name: string) => name.trim().toLowerCase() === "condition";

export function getVariantCondition(variant: VariantLike | null | undefined): Condition | null {
  const opt = variant?.selectedOptions?.find((o) => isConditionName(o.name));
  const v = opt?.value.trim().toLowerCase();
  return v === "used" ? "used" : v === "new" ? "new" : null;
}

export function hasConditionOption(product: ProductOptionsLike | null | undefined): boolean {
  const opt = product?.options?.find((o) => isConditionName(o.name));
  if (!opt) return false;
  const values = opt.values.map((v) => v.trim().toLowerCase());
  return values.includes("new") && values.includes("used");
}

export function findVariantIndexByCondition(
  variants: Array<VariantLike | { node: VariantLike }>,
  condition: Condition,
): number {
  return variants.findIndex((v) => getVariantCondition("node" in v ? v.node : v) === condition);
}

export function parseConditionParam(value: unknown): Condition | null {
  return value === "used" || value === "new" ? value : null;
}

/** Old standalone used listings that were merged into their new product as a Used variant. */
export const LEGACY_USED_REDIRECTS: Readonly<Record<string, string>> = {
  "unitree-g1-edu-standard-u1-humanoid-robot-used-grade-b": "unitree-g1-edu-standard-u1-humanoid-robot",
  "unitree-g1-edu-plus-u2-humanoid-robot-used-grade-b": "unitree-g1-edu-plus-u2-humanoid-robot",
  "used-unitree-g1-humanoid-robot": "unitree-g1-humanoid-robot",
  "used-unitree-go2-quadruped-robot-dog": "unitree-go2-quadruped-robot-dog",
  "unitree-r1-u1-humanoid-robot-used-grade-b": "unitree-r1-edu-u1-humanoid-robot",
  "unitree-r1-u2-humanoid-robot-used-grade-b": "unitree-r1-edu-u2-humanoid-robot",
  "unitree-h2-humanoid-robot-used-grade-b": "unitree-h2-humanoid-robot",
};

export function getLegacyUsedRedirect(handle: string | null | undefined): string | null {
  if (!handle || !Object.prototype.hasOwnProperty.call(LEGACY_USED_REDIRECTS, handle)) return null;
  const target = LEGACY_USED_REDIRECTS[handle];
  return target ? `/product/${target}?condition=used` : null;
}

/** Sitemap rule: merged legacy used handles are redirects, never listed. */
export function isLegacyUsedHandle(handle: string): boolean {
  return getLegacyUsedRedirect(handle) !== null;
}

/** Hidden stale listings (exact handles) temporarily redirect to the pre-owned collection. */
export function getHiddenUsedRedirect(handle: string | null | undefined): string | null {
  return isHiddenUsedHandle(handle) ? PRE_OWNED_PATH : null;
}

/**
 * Stale standalone used listings that have no verified matching parent. Their old URLs 302 to
 * the pre-owned collection, and they are dropped from every listing, search and sitemap. Exact
 * handles only: never match on a "used" substring.
 */
export const HIDDEN_USED_HANDLES: ReadonlySet<string> = new Set([
  "noetix-n2-humanoid-robot-used-grade-b",
  "unitree-go2-air-quadruped-robot-used-grade-b",
  "unitree-go1-pro-quadruped-robot-used-grade-b",
  "deep-robotics-lite3-quadruped-robot-used-grade-b",
  "unitree-4d-lidar-l1-used-accessory",
  "unitree-go2-charging-station-used-accessory",
  "linkerbot-linker-hand-o6-dexterous-robot-hand-used",
]);

/** Homepage pre-owned row: merged products that carry a Used variant. */
export const HOME_PRE_OWNED_QUERY = "tag:Has_Used_Variant";

export const PRE_OWNED_PATH = "/products/pre-owned";

export function isHiddenUsedHandle(handle: string | null | undefined): boolean {
  return !!handle && HIDDEN_USED_HANDLES.has(handle);
}

/** Drops hidden listings from a Storefront product edge list. */
export function withoutHiddenProducts<T extends { node: { handle: string } }>(products: T[]): T[] {
  return products.filter((p) => !isHiddenUsedHandle(p.node.handle));
}

/** Shared size for listing queries (route loaders and pages must use the same value). */
export const LISTING_LIMIT = 100;

type Money = { amount: string; currencyCode: string };
export type ListingVariant = {
  id: string;
  title: string;
  price: Money;
  availableForSale: boolean;
  selectedOptions: OptionLike[];
};
export type ListingProduct = {
  handle: string;
  tags?: string[] | null;
  options?: Array<{ name: string; values: string[] }> | null;
  variants: { edges: Array<{ node: ListingVariant }> };
};

export interface ListingSelection {
  variant: ListingVariant | null;
  index: number;
  condition: Condition;
  /** True when this listing is a genuine Used unit (Used variant, or a standalone used listing). */
  isUsed: boolean;
  price: Money | null;
  priceAmount: number;
  availableForSale: boolean;
  /** Product page URL that opens the same selection. */
  path: string;
  /** Another real choice (e.g. size) exists: quick-add must send the buyer to the product page. */
  needsChoice: boolean;
}

const hasUsedTag = (tags?: string[] | null) => !!tags?.some((t) => t.toLowerCase() === "condition_used");

/** Index the product page selects on first render when no ?condition / ?variant is given. */
export function pdpInitialVariantIndex(product: ListingProduct): number {
  const variants = product.variants.edges;
  if (!variants.length) return -1;
  if (hasConditionOption(product)) return Math.max(0, findVariantIndexByCondition(variants, "new"));
  if (hasUsedTag(product.tags)) {
    const us = variants.findIndex(({ node }) => {
      const hay = `${node.title} ${node.selectedOptions.map((o) => o.value).join(" ")}`.toLowerCase();
      return hay.includes("us local") || hay.includes("us stock") || (hay.includes("us") && hay.includes("stock"));
    });
    if (us >= 0) return us;
  }
  return 0;
}

/** One selection used by cards, search, filters, sorting and ItemList so all agree with the PDP. */
export function selectListingVariant(product: ListingProduct, opts: { preferUsed?: boolean } = {}): ListingSelection {
  const variants = product.variants.edges;
  const merged = hasConditionOption(product);
  let index = pdpInitialVariantIndex(product);
  let withUsedParam = false;
  if (merged && opts.preferUsed) {
    const used = findVariantIndexByCondition(variants, "used");
    if (used >= 0) {
      index = used;
      withUsedParam = true;
    }
  }
  const variant = index >= 0 ? variants[index]?.node ?? null : null;
  const condition: Condition = merged ? getVariantCondition(variant) ?? "new" : hasUsedTag(product.tags) ? "used" : "new";
  const needsChoice =
    !!product.options?.some(
      (o) => !isConditionName(o.name) && o.name !== "Title" && o.values.filter((v) => v !== "Default Title").length > 1,
    );
  const priceAmount = variant ? parseFloat(variant.price.amount || "0") : 0;
  return {
    variant,
    index,
    condition,
    isUsed: condition === "used",
    price: variant?.price ?? null,
    priceAmount: Number.isFinite(priceAmount) ? priceAmount : 0,
    availableForSale: !!variant?.availableForSale,
    path: `/product/${product.handle}${withUsedParam ? "?condition=used" : ""}`,
    needsChoice,
  };
}
