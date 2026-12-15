import { createFileRoute } from "@tanstack/react-router";
import Index from "@/pages/Index";
import { homeBrandsQuery, homeProductRequest } from "@/components/home/catalog";
import { productsQueryOptions } from "@/hooks/useShopifyProducts";
import { prefetch } from "@/lib/routeData";

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    Promise.all([
      prefetch(
        context.queryClient,
        productsQueryOptions(...homeProductRequest),
      ),
      prefetch(context.queryClient, homeBrandsQuery),
    ]),
  component: Index,
});
