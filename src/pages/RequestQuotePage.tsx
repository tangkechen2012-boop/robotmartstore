import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";

/** Fallback only: /request-quote redirects to /products before this renders. */
const RequestQuotePage = () => (
  <div className="max-w-3xl mx-auto px-4 py-20 text-center">
    <h1 className="text-3xl font-bold mb-4">Browse our products</h1>
    <p className="text-muted-foreground mb-8">Listed prices and purchase options are shown on each product page.</p>
    <Button asChild className="rounded-pill px-8 font-semibold">
      <Link to="/products">View products</Link>
    </Button>
  </div>
);

export default RequestQuotePage;
