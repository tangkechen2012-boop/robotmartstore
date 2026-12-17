import type { QueryClient } from "@tanstack/react-query";
import { notFound, redirect } from "@tanstack/react-router";
import { productByHandleQueryOptions, productsQueryOptions } from "@/hooks/useShopifyProducts";
import { collectionRedirectUrl, isCollectionHandle, legacyProductPath } from "@/lib/seoRoutes";
import { TAG_COLLECTION_QUERIES } from "@/lib/catalogCollections";
import { prefetch } from "@/lib/routeData";
import { getHiddenUsedRedirect, getLegacyUsedRedirect, LISTING_LIMIT } from "@/lib/condition";

/** Merged legacy used listings: one-hop 301 to the new product with the Used variant selected. */
export function redirectLegacyUsed(handle: string): void {
  const target = getLegacyUsedRedirect(handle);
  if (target) throw redirect({ href: target, statusCode: 301 });
  // Hidden stale used listings (exact handles only): temporary 302 to the pre-owned collection.
  const hidden = getHiddenUsedRedirect(handle);
  if (hidden) throw redirect({ href: hidden, statusCode: 302 });
}

/**
 * Loader for /products/$slug and /collections/$slug.
 * Known collection handles always win. Any other slug is checked against Shopify: a verified
 * product handle gets a 301 to /product/<handle> (query string kept); anything else is a 404.
 */
export async function loadCollection(
  queryClient: QueryClient,
  slug: string,
  location: { pathname: string; searchStr?: string },
) {
  const search = location.searchStr ? `?${location.searchStr.replace(/^\?/, "")}` : "";
  const canonical = collectionRedirectUrl(location.pathname, search);
  if (canonical) throw redirect({ href: canonical, statusCode: 301, replace: true });
  if (isCollectionHandle(slug)) {
    await prefetch(queryClient, productsQueryOptions(LISTING_LIMIT, TAG_COLLECTION_QUERIES[slug]));
    return;
  }
  redirectLegacyUsed(slug);
  const product = (await prefetch(queryClient, productByHandleQueryOptions(slug))) as { handle?: string } | null;
  const target = legacyProductPath(location.pathname, product?.handle);
  if (target) {
    throw redirect({ href: `${target}${search}`, statusCode: 301 });
  }
  throw notFound();
}
