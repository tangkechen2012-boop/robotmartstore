import { createFileRoute } from "@tanstack/react-router";
import BrandsPage from "@/pages/BrandsPage";
import { productsQueryOptions } from "@/hooks/useShopifyProducts";
import { prefetch } from "@/lib/routeData";
import { LISTING_LIMIT } from "@/lib/condition";

export const Route = createFileRoute("/brands")({
  loader: ({ context }) => prefetch(context.queryClient, productsQueryOptions(LISTING_LIMIT)),
  component: BrandsPage,
});
