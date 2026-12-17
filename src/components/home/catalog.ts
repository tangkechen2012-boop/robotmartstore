import { queryOptions } from "@tanstack/react-query";
import {
  HOME_PRE_OWNED_QUERY,
  LISTING_LIMIT,
  getVariantCondition,
  hasConditionOption,
  isHiddenUsedHandle,
  isLegacyUsedHandle,
  selectListingVariant,
} from "@/lib/condition";
import { getSalesStrategy } from "@/lib/salesStrategy";
import { storefrontApiRequest, type ShopifyProduct } from "@/lib/shopify";

// One bounded product pool. Route loader and hook must use the same arguments.
export const homeProductRequest = [
  16,
  [
    HOME_PRE_OWNED_QUERY,
    "tag:'G1 Basic'",
    "tag:'quadruped robot'",
    "tag:Category_RoboticArm",
    "tag:LinkerBot",
    "tag:Accessory_Gripper",
  ].join(" OR "),
] as const;

export const models = {
  g1: "unitree-g1-humanoid-robot",
  go2: "unitree-go2-quadruped-robot-dog",
  arm: "unitree-z1-robotic-arm-extension-for-go2",
  hand: "linkerbot-l20-dexterous-hand",
  gripper: "unitree-g1-dexterous-gripper-end-effector",
  h2: "unitree-h2-humanoid-robot",
  r1: "unitree-r1-edu-u1-humanoid-robot",
};

const order = [
  models.g1,
  models.go2,
  models.arm,
  models.hand,
  models.h2,
  models.r1,
  "unitree-g1-edu-standard-u1-humanoid-robot",
  "unitree-r1-edu-u2-humanoid-robot",
  "unitree-g1-edu-plus-u2-humanoid-robot",
];

const listed = (handle: string) =>
  !isHiddenUsedHandle(handle) && !isLegacyUsedHandle(handle);

export function homeSelection(products: ShopifyProduct[], preferUsed: boolean) {
  const byHandle = new Map(
    products.map((product) => [product.node.handle, product]),
  );
  return order
    .flatMap((handle) => {
      const product = byHandle.get(handle);
      if (
        !product ||
        !listed(handle) ||
        !product.node.images.edges[0]?.node.url
      )
        return [];
      const { node } = product;
      const selection = selectListingVariant(node, { preferUsed });
      if (
        !selection.availableForSale ||
        !selection.price ||
        selection.priceAmount <= 0
      )
        return [];
      if (preferUsed && !hasConditionOption(node)) return [];
      if (
        selection.isUsed !== preferUsed ||
        (getVariantCondition(selection.variant) === "used") !== preferUsed
      )
        return [];
      const strategy = getSalesStrategy({
        ...node,
        priceRange: { minVariantPrice: selection.price },
      });
      return strategy.mode === "direct-sale"
        ? [{ product, path: selection.path }]
        : [];
    })
    .slice(0, 4);
}

type VendorRow = { handle: string; vendor: string; availableForSale: boolean };

// The directory limit is shared with /brands. Skip descriptions, variants and galleries here.
export const homeBrandsQuery = queryOptions({
  queryKey: ["home-brands", LISTING_LIMIT],
  queryFn: async () => {
    const response = await storefrontApiRequest(
      `query HomeBrands($first: Int!) {
        products(first: $first) {
          nodes { handle vendor availableForSale }
        }
      }`,
      { first: LISTING_LIMIT },
    );
    const rows: VendorRow[] = response?.data?.products?.nodes ?? [];
    const names = new Set(
      rows
        .filter((row) => row.availableForSale && listed(row.handle))
        .map((row) => row.vendor.trim()),
    );
    return [
      names.has("Unitree") ? "Unitree" : "Unitree Robotics",
      "LinkerBot",
      "AGIBOT",
      "Booster Robotics",
      "Daimon Robotics",
      "DOBOT",
      names.has("LimX Dynamics") ? "LimX Dynamics" : "Limx Dynamics",
      "UBTECH Robotics",
      "WEILAN",
    ].filter((name) => names.has(name));
  },
  staleTime: 60_000,
});
