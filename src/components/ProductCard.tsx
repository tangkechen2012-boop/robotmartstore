import { Link, useNavigate } from "@/lib/router-compat";
import { ShopifyProduct } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { Button } from "@/components/ui/button";
import { MessageSquare, ShoppingCart, Loader2, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { getSalesStrategy, getStockLabel } from "@/lib/salesStrategy";
import { trackAddToCart } from "@/lib/analytics";
import { selectListingVariant } from "@/lib/condition";
import { shopifyImageUrl, shopifyImageSrcSet } from "@/lib/shopifyImage";

interface ProductCardProps {
  product: ShopifyProduct;
  /** Pre-owned listings: show and link the Used variant when the product has a Condition option. */
  preferUsed?: boolean;
}

export const ProductCard = ({ product, preferUsed = false }: ProductCardProps) => {
  const navigate = useNavigate();
  const addItem = useCartStore(state => state.addItem);
  const isLoading = useCartStore(state => state.isLoading);
  const { node } = product;
  const image = node.images.edges[0]?.node;
  // One shared selection: the price, link, stock and cart line all come from the same variant.
  const selection = selectListingVariant(node, { preferUsed });
  const { variant, path: productPath, needsChoice } = selection;
  const showUsedVariant = selection.isUsed;
  const strategy = getSalesStrategy({ ...node, priceRange: { minVariantPrice: variant?.price || { amount: "0", currencyCode: "USD" } } });
  const isDirectSale = strategy.mode === "direct-sale" && !!variant;
  const stockLabel = isDirectSale ? getStockLabel(node, selection.availableForSale) : strategy.badge;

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
    toast.success("Added to cart", { description: node.title, position: "top-center" });
  };

  const handleProductClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(productPath);
  };

  return (
    <Link to={productPath} className="group block">
      <div className="rounded-2xl overflow-hidden bg-card border hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300">
        <div className="aspect-square bg-slate-100 relative overflow-hidden">
          {image ? (
            <img
              src={shopifyImageUrl(image.url, 400)}
              srcSet={shopifyImageSrcSet(image.url, [300, 400, 600, 800])}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
              alt={image.altText || node.title}
              width={400}
              height={400}
              className="w-full h-full object-contain p-5 group-hover:scale-103 transition-transform duration-300"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
              No Image
            </div>
          )}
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
          <span className={`absolute bottom-3 left-3 right-3 w-fit backdrop-blur-sm text-[10px] font-medium px-2 py-0.5 rounded ${stockLabel === "In stock" ? "bg-stock/10 text-stock" : "bg-background/90 text-foreground"}`}>
            {stockLabel}
          </span>
        </div>
        <div className="p-4">
          <h3 className="text-sm font-medium leading-5 line-clamp-2 min-h-10">{node.title}</h3>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="whitespace-nowrap text-base font-bold text-primary">
              {strategy.priceLabel || (selection.price ? `$${selection.priceAmount.toFixed(2)}` : "Currently unavailable")}
            </span>
            {isDirectSale && needsChoice ? (
              <Button
                size="icon"
                variant="outline"
                className="h-9 w-9 rounded-xl"
                onClick={handleProductClick}
                aria-label={`Choose options for ${node.title}`}
                title="Choose options"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            ) : isDirectSale ? (
              <Button
                size="icon"
                variant="outline"
                className="h-9 w-9 rounded-xl"
                onClick={handleAddToCart}
                disabled={isLoading || !selection.availableForSale}
                aria-label={`Add ${node.title} to cart`}
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
              </Button>
            ) : (
              <Button
                size="icon"
                variant="outline"
                className="h-9 w-9 rounded-xl"
                onClick={handleProductClick}
                aria-label={`View ${node.title}`}
              >
                <MessageSquare className="h-4 w-4" />
              </Button>
            )}
          </div>
          {isDirectSale && variant && !variant.availableForSale && (
            <p className="text-xs text-destructive mt-1">Out of stock</p>
          )}
        </div>
      </div>
    </Link>
  );
};
