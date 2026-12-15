import { Link, useNavigate } from "@/lib/router-compat";
import { ShopifyProduct } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { Button } from "@/components/ui/button";
import {
  MessageSquare,
  ShoppingCart,
  Loader2,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { getSalesStrategy, getStockLabel } from "@/lib/salesStrategy";
import { trackAddToCart } from "@/lib/analytics";
import { selectListingVariant } from "@/lib/condition";
import { shopifyImageUrl, shopifyImageSrcSet } from "@/lib/shopifyImage";

interface ProductCardProps {
  product: ShopifyProduct;
  /** Pre-owned listings: show and link the Used variant when the product has a Condition option. */
  preferUsed?: boolean;
  /** Homepage presentation with separate link and purchase controls. */
  featured?: boolean;
}

export const ProductCard = ({
  product,
  preferUsed = false,
  featured = false,
}: ProductCardProps) => {
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);
  const isLoading = useCartStore((state) => state.isLoading);
  const { node } = product;
  const image = node.images.edges[0]?.node;
  // One shared selection: the price, link, stock and cart line all come from the same variant.
  const selection = selectListingVariant(node, { preferUsed });
  const { variant, path: productPath, needsChoice } = selection;
  const showUsedVariant = selection.isUsed;
  const strategy = getSalesStrategy({
    ...node,
    priceRange: {
      minVariantPrice: variant?.price || { amount: "0", currencyCode: "USD" },
    },
  });
  const isDirectSale = strategy.mode === "direct-sale" && !!variant;
  const stockLabel = isDirectSale
    ? getStockLabel(node, selection.availableForSale)
    : strategy.badge;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!variant) return;
    if (needsChoice) {
      navigate(productPath);
      return;
    }
    await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions || [],
    });
    trackAddToCart({
      item_id: variant.id,
      item_name: node.title,
      item_brand: node.vendor || undefined,
      item_category: node.productType || undefined,
      item_variant: variant.title,
      price: parseFloat(variant.price.amount),
      quantity: 1,
    });
    toast.success("Added to cart", {
      description: node.title,
      position: "top-center",
    });
  };

  const handleProductClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(productPath);
  };

  const picture = image ? (
    <img
      src={shopifyImageUrl(image.url, 400)}
      srcSet={shopifyImageSrcSet(image.url, [300, 400, 600, 800])}
      sizes={
        featured
          ? "(min-width: 1280px) 298px, (min-width: 768px) calc(24vw - 7px), calc(50vw - 22px)"
          : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
      }
      alt={image.altText || node.title}
      width={400}
      height={400}
      className={
        featured
          ? "size-full object-contain"
          : "w-full h-full object-contain p-5 group-hover:scale-103 transition-transform duration-300"
      }
      loading="lazy"
      decoding="async"
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
      No Image
    </div>
  );

  const actionClass = featured
    ? "rm-add size-11 shrink-0 rounded-[10px] text-primary [&_svg]:size-5"
    : "h-9 w-9 rounded-xl";
  const actionTitle =
    featured && showUsedVariant ? `pre-owned ${node.title}` : node.title;
  const priceId = featured ? `featured-price-${node.handle}` : undefined;
  const action =
    isDirectSale && needsChoice ? (
      <Button
        size="icon"
        variant="outline"
        className={actionClass}
        onClick={handleProductClick}
        aria-label={`Choose options for ${actionTitle}`}
        aria-describedby={priceId}
        title="Choose options"
      >
        <SlidersHorizontal className="h-4 w-4" />
      </Button>
    ) : isDirectSale ? (
      <Button
        size="icon"
        variant="outline"
        className={actionClass}
        onClick={handleAddToCart}
        disabled={isLoading || !selection.availableForSale}
        aria-label={`Add ${actionTitle} to cart`}
        aria-describedby={priceId}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ShoppingCart className="h-4 w-4" />
        )}
      </Button>
    ) : (
      <Button
        size="icon"
        variant="outline"
        className={actionClass}
        onClick={handleProductClick}
        aria-label={`View ${actionTitle}`}
      >
        <MessageSquare className="h-4 w-4" />
      </Button>
    );

  if (featured) {
    return (
      <article className="rm-card">
        <Link
          to={productPath}
          aria-label={`${stockLabel} ${actionTitle}`}
          aria-describedby={priceId}
          className="block rounded-[12px]"
        >
          <div className="rm-photo">{picture}</div>
          <div className="rm-info">
            <div className="rm-meta">
              <span className="inline-flex items-center gap-1 text-green-800">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-green-700"
                />
                {stockLabel}
              </span>{" "}
              {showUsedVariant && (
                <span className="text-slate-600">Pre-owned</span>
              )}{" "}
            </div>
            <h3 className="rm-name">{node.title}</h3>
          </div>
        </Link>
        <div className="rm-purchase">
          <span
            id={priceId}
            className="whitespace-nowrap font-bold tabular-nums tracking-tight"
          >
            {strategy.priceLabel ||
              (selection.price &&
                selection.priceAmount.toLocaleString("en-US", {
                  style: "currency",
                  currency: selection.price.currencyCode,
                }))}
          </span>
          {action}
        </div>
      </article>
    );
  }

  return (
    <Link to={productPath} className="group block">
      <div className="rounded-2xl overflow-hidden bg-card border hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300">
        <div className="aspect-square bg-slate-100 relative overflow-hidden">
          {picture}
          {/* Vendor and Used badges stack so they never overlap on narrow cards. */}
          <div className="absolute top-3 left-3 right-3 flex flex-col items-start gap-1">
            {node.vendor && (
              <span className="max-w-full truncate bg-card/90 backdrop-blur-sm text-foreground text-[10px] font-medium px-2 py-0.5 rounded-pill">
                {node.vendor}
              </span>
            )}
            {showUsedVariant && (
              <span className="bg-accent text-accent-foreground text-[10px] font-semibold px-2 py-0.5 rounded-pill uppercase tracking-wide">
                Used / Pre-owned
              </span>
            )}
          </div>
          <span
            className={`absolute bottom-3 left-3 right-3 w-fit backdrop-blur-sm text-[10px] font-medium px-2 py-0.5 rounded ${stockLabel === "In stock" ? "bg-stock/10 text-stock" : "bg-background/90 text-foreground"}`}
          >
            {stockLabel}
          </span>
        </div>
        <div className="p-4">
          <h3 className="text-sm font-medium leading-5 line-clamp-2 min-h-10">
            {node.title}
          </h3>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="whitespace-nowrap text-base font-bold text-primary">
              {strategy.priceLabel ||
                (selection.price
                  ? `$${selection.priceAmount.toFixed(2)}`
                  : "Currently unavailable")}
            </span>
            {action}
          </div>
          {isDirectSale && variant && !variant.availableForSale && (
            <p className="text-xs text-destructive mt-1">Out of stock</p>
          )}
        </div>
      </div>
    </Link>
  );
};
