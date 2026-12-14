import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";
import { productsQueryOptions } from "@/hooks/useShopifyProducts";
import { prefetch } from "@/lib/routeData";
import { HOME_PRE_OWNED_QUERY } from "@/lib/condition";

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    Promise.all([
      prefetch(context.queryClient, productsQueryOptions(10)),
      prefetch(context.queryClient, productsQueryOptions(8, HOME_PRE_OWNED_QUERY)),
    ]),
  component: Index,
});
