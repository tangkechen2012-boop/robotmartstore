import { useParams, useSearchParams } from "@/lib/router-compat";
import { useNavigate as useRouterNavigate } from "@tanstack/react-router";
import { findVariantIndexByCondition, getVariantCondition, hasConditionOption, parseConditionParam, type Condition } from "@/lib/condition";
import { sanitizeProductHtml } from "@/lib/sanitizeHtml";
import { useShopifyProductByHandle, useShopifyProducts } from "@/hooks/useShopifyProducts";
import { useCartStore } from "@/stores/cartStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MessageSquare, ShoppingCart, Loader2, ChevronLeft, Minus, Plus, Truck, Headphones, Wrench } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { getSalesStrategy, getStockLabel } from "@/lib/salesStrategy";
import { isAuthorizedVendor } from "@/lib/company";
import { trackAddToCart, trackViewItem } from "@/lib/analytics";
import { Seo } from "@/components/Seo";
import { UsedAvailableBanner } from "@/components/UsedAvailableBanner";
import { isUsedProduct, getRelatedNewHandle, useUsedListingsForNew } from "@/hooks/useRelatedCondition";
import { ProductCard } from "@/components/ProductCard";
import { shopifyImageUrl, shopifyImageSrcSet } from "@/lib/shopifyImage";
import { extractFaqs } from "@/lib/faqFromHtml";

const ProductDetail = () => {
  const { handle } = useParams<{ handle: string }>();
  const { data: product, isLoading } = useShopifyProductByHandle(handle || "");
  const addItem = useCartStore(state => state.addItem);
  const cartLoading = useCartStore(state => state.isLoading);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const images = product?.images?.edges || [];
  const variants = product?.variants?.edges || [];
  // Merged New/Used products: the selected variant follows the URL (?condition, then ?variant, else New).
  const conditionMode = hasConditionOption(product);
  const [searchParams] = useSearchParams();
  const routerNavigate = useRouterNavigate();
  const conditionIdx = useMemo(() => {
    if (!conditionMode) return -1;
    const fromParam = parseConditionParam(searchParams.get("condition"));
    if (fromParam) {
      const i = findVariantIndexByCondition(variants, fromParam);
      if (i >= 0) return i;
    }
    const variantParam = searchParams.get("variant");
    if (variantParam) {
      const i = variants.findIndex((v: { node: { id: string } }) => v.node.id === variantParam || v.node.id.endsWith(`/${variantParam}`));
      if (i >= 0) return i;
    }
    return Math.max(0, findVariantIndexByCondition(variants, "new"));
  }, [conditionMode, searchParams, variants]);
  const activeVariantIdx = conditionMode ? conditionIdx : selectedVariantIdx;
  const selectCondition = (condition: Condition) => {
    routerNavigate({
      to: ".",
      search: ((prev: Record<string, unknown>) => {
        const next: Record<string, unknown> = { ...prev, condition };
        delete next["variant"];
        return next;
      }) as never,
      replace: true,
      resetScroll: false,
    });
  };
  const selectedVariant = variants[activeVariantIdx]?.node;
  const priceRaw = selectedVariant?.price || product?.priceRange?.minVariantPrice;
  const priceAmount = parseFloat(priceRaw?.amount || "0");

  const productIsUsed = conditionMode
    ? getVariantCondition(selectedVariant) === "used"
    : isUsedProduct(product?.tags);

  // For used products, force-select the US Local Stock variant and hide options
  useEffect(() => {
    if (conditionMode || !productIsUsed || !variants.length) return;
    const usIdx = variants.findIndex((v: { node: { title: string; selectedOptions: Array<{ value: string }> } }) => {
      const hay = (v.node.title + " " + v.node.selectedOptions.map(o => o.value).join(" ")).toLowerCase();
      return hay.includes("us local") || hay.includes("us stock") || (hay.includes("us") && hay.includes("stock"));
    });
    if (usIdx >= 0 && usIdx !== selectedVariantIdx) setSelectedVariantIdx(usIdx);
  }, [conditionMode, productIsUsed, variants, selectedVariantIdx]);
  const relatedNewHandle = getRelatedNewHandle(product?.tags);
  const { data: usedListings = [] } = useUsedListingsForNew(
    !productIsUsed && !conditionMode ? product?.handle : null,
    !productIsUsed && !conditionMode && !!product?.handle,
  );

  // Build spec rows from structured tags like "Voltage_48V", "Payload_30kg", "Platform_Humanoid"
  const SKIP_TAG_PREFIXES = ["category_", "condition_", "relatednew_", "grade_", "brand_"];
  const specRows = useMemo(() => {
    const tags: string[] = product?.tags || [];
    const rows: Array<{ label: string; value: string }> = [];
    const seen = new Set<string>();
    for (const t of tags) {
      const idx = t.indexOf("_");
      if (idx <= 0) continue;
      const prefix = t.slice(0, idx);
      const value = t.slice(idx + 1).replace(/_/g, " ").trim();
      if (!value) continue;
      const lower = (prefix + "_").toLowerCase();
      if (SKIP_TAG_PREFIXES.some(p => lower.startsWith(p))) continue;
      const label = prefix.charAt(0).toUpperCase() + prefix.slice(1).toLowerCase();
      const key = label + "|" + value;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ label, value });
    }
    if (product?.vendor && !rows.some(r => r.label === "Brand")) rows.unshift({ label: "Brand", value: product.vendor });
    if (product?.productType && !rows.some(r => r.label === "Type")) rows.unshift({ label: "Type", value: product.productType });
    return rows;
  }, [product?.tags, product?.vendor, product?.productType]);

  // Related products: same product type, exclude self
  const { data: relatedRaw = [] } = useShopifyProducts(8, product?.productType ? `product_type:"${product.productType}"` : undefined);
  const relatedProducts = useMemo(
    () => relatedRaw.filter((p) => p.node.handle !== product?.handle).slice(0, 4),
    [relatedRaw, product?.handle],
  );

  // GA4 view_item / Meta ViewContent once per product
  useEffect(() => {
    if (!product || !selectedVariant) return;
    trackViewItem({
      item_id: selectedVariant.id,
      item_name: product.title,
      item_brand: product.vendor || undefined,
      item_category: product.productType || undefined,
      item_variant: selectedVariant.title,
      price: parseFloat(selectedVariant.price?.amount || "0"),
      quantity: 1,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  const shopifySeoTitle = (product?.seo?.title || "").trim();
  const defaultShopifySeoTitle = product ? `${product.title} | RobotMart` : "";
  const seoTitle = product
    ? shopifySeoTitle && shopifySeoTitle !== defaultShopifySeoTitle
      ? shopifySeoTitle
      : `${product.title} — RobotMart`
    : "";
  // Shopify's SEO description wins when the merchant filled it in; otherwise fall back to the body copy.
  const shopifySeoDescription = (product?.seo?.description || "").trim();
  const seoDesc = product
    ? shopifySeoDescription ||
      (product.description || "").replace(/\s+/g, " ").trim().slice(0, 155)
    : "";
  const canonicalPath = product ? `/product/${product.handle}` : "";
  const heroImage = images[0]?.node?.url;
  const productSchema: Record<string, unknown> | undefined = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        url: `https://www.robotmart.store/product/${product.handle}`,
        name: product.title,
        description: seoDesc,
        image: images.map((i: { node: { url: string } }) => i.node.url),
        sku: selectedVariant?.id,
        brand: product.vendor ? { "@type": "Brand", name: product.vendor } : undefined,
        offers: conditionMode
          ? variants
              .map((v: { node: { price: { amount: string; currencyCode: string }; availableForSale: boolean; selectedOptions: Array<{ name: string; value: string }> } }) => {
                const c = getVariantCondition(v.node);
                const amount = parseFloat(v.node.price.amount || "0");
                if (!c || !(amount > 0)) return null;
                return {
                  "@type": "Offer",
                  url: `https://www.robotmart.store/product/${product.handle}?condition=${c}`,
                  priceCurrency: v.node.price.currencyCode || "USD",
                  price: amount.toFixed(2),
                  availability: v.node.availableForSale ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                  itemCondition: c === "used" ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition",
                };
              })
              .filter(Boolean)
          : priceAmount > 0
            ? {
                "@type": "Offer",
                url: `https://www.robotmart.store/product/${product.handle}`,
                priceCurrency: priceRaw?.currencyCode || "USD",
                price: priceAmount.toFixed(2),
                availability: selectedVariant?.availableForSale
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
              }
            : undefined,
      }
    : undefined;
  const faqs = extractFaqs(product?.descriptionHtml || "");
  const faqSchema: Record<string, unknown> | undefined = faqs.length >= 2
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      }
    : undefined;

  if (isLoading) {
    // Reserve vertical space close to the final layout so the footer
    // doesn't jump down when product data arrives (prevents CLS).
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 min-h-[1800px]">
        <div className="animate-pulse grid md:grid-cols-2 gap-6 md:gap-8">
          <div className="aspect-square bg-muted rounded-md w-full" />
          <div className="space-y-4">
            <div className="h-7 bg-muted rounded w-3/4" />
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-10 bg-muted rounded w-1/2 mt-6" />
            <div className="h-24 bg-muted rounded" />
            <div className="h-12 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <Seo
          title="Product not found — RobotMart"
          description="This product is unavailable. Browse the RobotMart catalog for robotics platforms and accessories."
          path={`/product/${handle || ""}`}
          noindex
        />
        <h1 className="text-2xl font-bold mb-4">Product not found</h1>
        <Button asChild><Link to="/">Back to Home</Link></Button>
      </div>
    );
  }

  const strategy = getSalesStrategy({ ...product, priceRange: { minVariantPrice: priceRaw } });
  const isDirectSale = strategy.mode === "direct-sale";
  const stockLabel = getStockLabel(product, selectedVariant?.availableForSale, selectedVariant?.quantityAvailable);
  // Hide single-value options (e.g. "Fulfillment Option: Quote Required") — they are not a real choice.
  const visibleOptions = (product.options || []).filter(
    (o: { name: string; values: string[] }) => o.name !== "Title" && o.values.length > 1,
  );

  const handleAddToCart = async () => {
    if (!selectedVariant) return;
    const shopifyProduct = {
      node: {
        id: product.id,
        title: product.title,
        description: product.description,
        handle: product.handle,
        productType: product.productType || "",
        vendor: product.vendor || "",
        tags: product.tags || [],
        priceRange: product.priceRange,
        images: product.images,
        variants: product.variants,
        options: product.options,
      },
    };
    await addItem({
      product: shopifyProduct,
      variantId: selectedVariant.id,
      variantTitle: selectedVariant.title,
      price: selectedVariant.price,
      quantity,
      selectedOptions: selectedVariant.selectedOptions || [],
    });
    trackAddToCart({
      item_id: selectedVariant.id,
      item_name: product.title,
      item_brand: product.vendor || undefined,
      item_category: product.productType || undefined,
      item_variant: selectedVariant.title,
      price: parseFloat(selectedVariant.price.amount),
      quantity,
    });
    toast.success("Added to cart", { description: product.title, position: "top-center" });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 pb-28 md:pb-6">
      <Seo
        title={seoTitle}
        description={seoDesc}
        path={canonicalPath}
        image={heroImage}
        type="product"
        jsonLd={faqSchema && productSchema ? [productSchema, faqSchema] : productSchema}
      />
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6 min-w-0 overflow-hidden">
        <Link to="/" className="hover:text-foreground flex items-center gap-1 flex-shrink-0">
          <ChevronLeft className="h-3 w-3" /> Home
        </Link>
        <span className="flex-shrink-0">/</span>
        <span className="text-foreground truncate">{product.title}</span>
      </div>

      {/* Top section: Images + Purchase info */}
      <div className="grid md:grid-cols-2 gap-6 md:gap-8 mb-10 min-w-0">
        {/* Image gallery — main image on top, thumbnail row below (works on every viewport) */}
        <div className="flex flex-col gap-3 min-w-0">
          {/* Main image: stable 1:1 aspect, never crops, never overflows */}
          <div className="w-full aspect-square bg-slate-100 rounded-md overflow-hidden">
            {images[selectedImage]?.node ? (
              <img
                src={shopifyImageUrl(images[selectedImage].node.url, 900)}
                srcSet={shopifyImageSrcSet(images[selectedImage].node.url, [600, 900, 1200, 1600])}
                sizes="(max-width: 768px) 100vw, 600px"
                alt={images[selectedImage].node.altText || product.title}
                className="w-full h-full object-contain p-4 md:p-6"
                fetchPriority="high"
                decoding="async"
                width={800}
                height={800}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Image</div>
            )}
          </div>
          {/* Thumbnail row — horizontal scroll only when needed, contained */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 snap-x">
              {images.map((img: { node: { url: string; altText: string | null } }, i: number) => (
                <button
                  key={i}
                  type="button"
                  className={`flex-shrink-0 w-16 h-16 rounded border overflow-hidden bg-slate-100 snap-start ${i === selectedImage ? 'border-primary ring-1 ring-primary' : 'border-muted'}`}
                  onClick={() => setSelectedImage(i)}
                  aria-label={`View product image ${i + 1}`}
                >
                  <img src={shopifyImageUrl(img.node.url, 128)} alt="" width={64} height={64} className="w-full h-full object-contain p-1" loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right side: Title, price, quantity, add to cart */}
        <div>
          <h1 className="text-2xl font-bold mb-2">{product.title}</h1>

          {product.vendor && (
            <div className="flex items-center gap-2 mb-3">
              <Link to={`/brands#${product.vendor.toLowerCase()}`} className="text-sm text-primary hover:underline">
                {product.vendor}
              </Link>
              {isAuthorizedVendor(product.vendor) && (
                <Badge variant="secondary" className="bg-primary/10 text-primary text-[10px]">Authorized reseller</Badge>
              )}
            </div>
          )}

          {/* Quick spec strip */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mb-2">
            {product.productType && <span><span className="text-foreground/70 font-medium">Type:</span> {product.productType}</span>}
            <span><span className="text-foreground/70 font-medium">Condition:</span> {productIsUsed ? "Used / Pre-owned" : "New"}</span>
            <span><span className="text-foreground/70 font-medium">SKU:</span> {(selectedVariant?.sku || product.handle).toString().toUpperCase()}</span>
          </div>

          <Separator className="my-4" />

          {/* Condition cross-links */}
          {productIsUsed && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-md border border-border bg-muted/50 px-4 py-3 text-sm">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-accent/15 text-accent-foreground">Used / Pre-owned</Badge>
                <span className="text-muted-foreground">Condition graded · One-off unit</span>
              </div>
              {relatedNewHandle && (
                <Link to={`/product/${relatedNewHandle}`} className="text-primary hover:underline font-medium whitespace-nowrap">
                  View new →
                </Link>
              )}
            </div>
          )}
          {conditionMode
            ? !productIsUsed && findVariantIndexByCondition(variants, "used") >= 0 && (
                <UsedAvailableBanner usedListings={[]} onSelectUsed={() => selectCondition("used")} />
              )
            : !productIsUsed && <UsedAvailableBanner usedListings={usedListings} />}


          {/* Price */}
          {!isDirectSale ? (
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-2xl font-bold text-foreground">{strategy.priceLabel}</span>
            </div>
          ) : (
            <>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-sm text-muted-foreground">Price:</span>
                <span className="text-2xl font-bold text-foreground">
                  ${priceAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                Shipping is confirmed at checkout.
              </p>
            </>
          )}

          <div className="flex flex-wrap gap-2 mb-6">
            {!isDirectSale && (
              <Badge variant="secondary" className="bg-primary/10 text-primary">{strategy.badge}</Badge>
            )}
            {strategy.mode !== "unavailable" && (stockLabel === "Out of Stock" ? (
              <Badge variant="destructive">Out of Stock</Badge>
            ) : stockLabel === "In stock" ? (
              <>
                <Badge variant="secondary" className="bg-stock/10 text-stock">{stockLabel}</Badge>
                <span aria-hidden="true" className="self-center text-xs text-muted-foreground">·</span>
                <span className="self-center text-xs text-muted-foreground">
                  Each unit is re-inspected before shipping; estimated delivery about 30 days.
                </span>
              </>
            ) : (
              <Badge variant="secondary">{stockLabel}</Badge>
            ))}
          </div>

          {/* Variant selector */}
          {(conditionMode || !productIsUsed) && visibleOptions.length > 0 && (
            <div className="mb-6">
              {visibleOptions.map((option: { name: string; values: string[] }) => (
                <div key={option.name} className="mb-3">
                  <label className="text-sm font-medium mb-1.5 block">{option.name}</label>
                  <div className="flex flex-wrap gap-2">
                    {(conditionMode && option.name.trim().toLowerCase() === "condition"
                      ? [...option.values].sort((a, b) => (parseConditionParam(b.trim().toLowerCase()) === "new" ? 1 : 0) - (parseConditionParam(a.trim().toLowerCase()) === "new" ? 1 : 0))
                      : option.values
                    ).map((value: string) => {
                      const valueCondition = option.name.trim().toLowerCase() === "condition" ? parseConditionParam(value.trim().toLowerCase()) : null;
                      const variantIdx = variants.findIndex(
                        (v: { node: { selectedOptions: Array<{ name: string; value: string }> } }) =>
                          v.node.selectedOptions.some(o => o.name === option.name && o.value === value)
                      );
                      return (
                        <Button
                          key={value}
                          variant={variantIdx === activeVariantIdx ? "default" : "outline"}
                          size="sm"
                          onClick={() =>
                            conditionMode && valueCondition
                              ? selectCondition(valueCondition)
                              : setSelectedVariantIdx(variantIdx >= 0 ? variantIdx : 0)
                          }
                        >
                          {value}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quantity */}
          {isDirectSale && (
            <div className="flex items-center gap-3 mb-6">
              <span className="text-sm font-medium">Quantity:</span>
              <div className="flex items-center border rounded-md">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-none"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center text-sm font-medium">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-none"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* On Demand notice */}
          <div className="mb-4 rounded-md border border-border bg-muted/50 p-4 text-sm">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-foreground">{strategy.noticeTitle}</span>
            </div>
            <p className="text-muted-foreground leading-relaxed mb-2">
              {strategy.noticeBody}
            </p>
            {!isDirectSale && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                Purchase orders, wire transfer, education pricing, deposits, and delivery timelines can be reviewed with our team before an order is placed.
              </p>
            )}
          </div>

          {/* Purchase or contact */}
          <div className="flex gap-3">
            {isDirectSale && (
              <Button
                onClick={handleAddToCart}
                disabled={cartLoading || !selectedVariant?.availableForSale}
                size="lg"
                className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
              >
                {cartLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShoppingCart className="h-4 w-4 mr-2" />}
                Add to Cart
              </Button>
            )}
            {!isDirectSale && <Button
              variant="default"
              size="lg"
              className="flex-1 font-semibold"
              asChild
            >
              <Link to="/contact">
                <MessageSquare className="h-4 w-4 mr-2" />
                {strategy.primaryCta}
              </Link>
            </Button>}
          </div>
        </div>
      </div>

      {/* Full-width sections below */}
      <div className="border-t">
        {/* Description */}
        <ProductSection title="Description" defaultOpen>
          <div className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
            {product.descriptionHtml ? (
              <div dangerouslySetInnerHTML={{ __html: sanitizeProductHtml(product.descriptionHtml) }} className="prose prose-sm max-w-none text-muted-foreground [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-muted [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-muted [&_th]:px-3 [&_th]:py-2 [&_h2]:text-foreground [&_h3]:text-foreground [&_strong]:text-foreground" />
            ) : (
              <p>{product.description}</p>
            )}
          </div>
        </ProductSection>

        {/* Specifications — derived from structured tags (Key_Value or Prefix_Value) */}
        {specRows.length > 0 && (
          <ProductSection title="Specifications">
            <table className="w-full text-sm">
              <tbody>
                {specRows.map((row) => (
                  <tr key={row.label} className="border-b last:border-b-0">
                    <td className="py-2 pr-4 text-muted-foreground w-1/3 font-medium">{row.label}</td>
                    <td className="py-2 text-foreground">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ProductSection>
        )}

        {/* Shipping & Delivery */}
        <ProductSection title="Shipping & Delivery">
          <div className="text-sm">
            <div className="flex gap-3">
              <Truck className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-foreground mb-1">Delivery</div>
                <p className="text-muted-foreground leading-relaxed">
                  Each unit is re-inspected before shipping; estimated delivery about 30 days.
                </p>
              </div>
            </div>
          </div>
        </ProductSection>

        {/* Used listings show inspection + as-is returns; no warranty wording. */}
        <ProductSection title={productIsUsed ? "Inspection & Returns" : "Warranty & Returns"}>
          <div className="text-sm text-muted-foreground leading-relaxed space-y-2">
            {productIsUsed ? (
              <>
                <p><span className="font-medium text-foreground">Inspection:</span> Each pre-owned unit is inspected and function-tested before listing. Cosmetic condition photos are provided in the listing gallery.</p>
                <p><span className="font-medium text-foreground">Returns:</span> Pre-owned items are sold as-is. Returns accepted only for defects materially different from the listing description.</p>
              </>
            ) : (
              <>
                <p><span className="font-medium text-foreground">Returns:</span> All sales are final. Contact us within 7 days of delivery for any quality concerns.</p>
              </>
            )}
          </div>
        </ProductSection>

        {/* Support */}
        <ProductSection title="Engineering Support">
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="flex gap-3">
              <Headphones className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-foreground mb-1">Pre-Sales Consultation</div>
                <p className="text-muted-foreground leading-relaxed">Specification review, application fit, and integration feasibility — available on request.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Wrench className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-medium text-foreground mb-1">Deployment & Integration</div>
                <p className="text-muted-foreground leading-relaxed">SDK onboarding, ROS / Python sample code, and optional on-site commissioning available on request.</p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <Button variant="outline" size="sm" asChild>
              <Link to="/contact">Talk to an engineer</Link>
            </Button>
          </div>
        </ProductSection>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <div className="flex items-end justify-between mb-4">
            <h2 className="text-xl font-bold">Related Products</h2>
            <Link to={`/collections/${(product.productType || "all").toLowerCase().replace(/\s+/g, "-")}`} className="text-sm text-primary hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.node.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile sticky CTA — only on small viewports */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 px-4 py-3">
        <div className="flex items-center gap-3 max-w-7xl mx-auto">
          <div className="flex-1 min-w-0">
            <div className="text-[11px] text-muted-foreground uppercase tracking-wide">
              {isDirectSale ? "Price" : strategy.badge}
            </div>
            <div className="text-base font-bold text-foreground truncate">
              {isDirectSale
                ? `$${priceAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : strategy.priceLabel}
            </div>
          </div>
          {isDirectSale && (
            <Button
              onClick={handleAddToCart}
              disabled={cartLoading || !selectedVariant?.availableForSale}
              size="sm"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
            >
              {cartLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
              <span className="ml-1.5">Add to Cart</span>
            </Button>
          )}
          {!isDirectSale && <Button variant="default" size="sm" asChild className="font-semibold">
            <Link to="/contact">
              {strategy.primaryCta}
            </Link>
          </Button>}
        </div>
      </div>
    </div>
  );
};


/* Collapsible section component matching RobotShop style */
function ProductSection({ title, defaultOpen, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(!!defaultOpen);

  return (
    <div className="border-b">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-4 text-left font-semibold text-base hover:text-primary transition-colors"
      >
        {title}
        <span className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
          <ChevronDown />
        </span>
      </button>
      {open && <div className="pb-6">{children}</div>}
    </div>
  );
}

function ChevronDown() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default ProductDetail;
