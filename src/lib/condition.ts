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
