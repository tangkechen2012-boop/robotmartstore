import { createFileRoute, redirect } from "@tanstack/react-router";
import RequestQuotePage from "@/pages/RequestQuotePage";

// Retired page: send visitors to the product catalog (HTTP 302 on server requests, history replace on client navigation).
export const Route = createFileRoute("/request-quote")({
  loader: () => {
    throw redirect({ href: "/products", statusCode: 302, replace: true });
  },
  component: RequestQuotePage,
});
