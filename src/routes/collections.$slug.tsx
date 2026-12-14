import { createFileRoute, redirect } from "@tanstack/react-router";
import CollectionPage from "@/pages/CollectionPage";
import { loadCollection } from "@/lib/collectionRouteData";
import { legacyCollectionAlias } from "@/lib/seoRoutes";

export const Route = createFileRoute("/collections/$slug")({
  loader: ({ context, params, location }) => {
    // Only the four exact legacy singular aliases redirect (302); everything else is unchanged.
    const alias = legacyCollectionAlias(params.slug);
    if (alias) throw redirect({ href: alias, statusCode: 302, replace: true });
    return loadCollection(context.queryClient, params.slug, location);
  },
  component: CollectionPage,
  notFoundComponent: CollectionPage,
});
