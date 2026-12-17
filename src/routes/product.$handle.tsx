import { createFileRoute, notFound } from "@tanstack/react-router";
import ProductDetail from "@/pages/ProductDetail";
import { productByHandleQueryOptions, productsQueryOptions } from "@/hooks/useShopifyProducts";
import { relatedProductsQuery } from "@/lib/catalogCollections";
import { prefetch } from "@/lib/routeData";
import { redirectLegacyUsed } from "@/lib/collectionRouteData";

export const Route = createFileRoute("/product/$handle")({
  loader: async ({ context, params }) => {
    // Merged used listings (301) and hidden stale used listings (302) win over any Shopify lookup.
    redirectLegacyUsed(params.handle);
    const product = (await prefetch(context.queryClient, productByHandleQueryOptions(params.handle))) as
      | { productType?: string | null; tags?: string[] }
      | null;
    // Unknown handle: real 404 status; the page renders its own noindex "Product not found" view.
    if (product === null && context.queryClient.getQueryData(productByHandleQueryOptions(params.handle).queryKey) === null) {
      throw notFound();
    }
    const relatedQuery = relatedProductsQuery(product);
    if (relatedQuery) await prefetch(context.queryClient, productsQueryOptions(8, relatedQuery));
  },
  component: ProductDetail,
  notFoundComponent: ProductDetail,
});
