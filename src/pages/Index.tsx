import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { PRE_OWNED_PATH } from "@/lib/condition";
import { useShopifyProducts } from "@/hooks/useShopifyProducts";
import { ProductCard } from "@/components/ProductCard";
import { Seo } from "@/components/Seo";
import { homeFaqSchema } from "@/content/homeFaqs";
import {
  homeBrandsQuery,
  homeProductRequest,
  homeSelection,
  models,
} from "@/components/home/catalog";
import { Categories, Hero } from "@/components/home/HomeIntro";
import { BuyerResources } from "@/components/home/BuyerResources";

const moreLink =
  "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary hover:underline";
const grid = "grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5";

const Index = () => {
  const { data: products = [], isLoading } = useShopifyProducts(
    ...homeProductRequest,
  );
  const { data: brands = [] } = useQuery(homeBrandsQuery);
  const [showUsed, setShowUsed] = useState(false);
  const newItems = homeSelection(products, false);
  const usedItems = homeSelection(products, true);
  const preferUsed = usedItems.length > 0 && (showUsed || !newItems.length);
  const featured = preferUsed ? usedItems : newItems;
  const g1 = newItems.find(({ product }) => product.node.handle === models.g1);
  const condition = preferUsed ? "pre-owned" : "new";
  const count = featured.length;

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: preferUsed ? "Featured pre-owned products" : "Featured products",
    numberOfItems: featured.length,
    itemListElement: featured.map(({ product, path }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: product.node.title,
      url: `https://www.robotmart.store${path}`,
    })),
  };

  return (
    <div data-robotmart-home="">
      <Seo
        title="Humanoid Robots, Robot Dogs & Robotic Arms | RobotMart"
        description="Shop new and pre-owned humanoid robots and quadruped robot dogs. Compare prices, explore robotic arms and accessories, and buy online at RobotMart."
        path="/"
        jsonLd={featured.length ? [homeFaqSchema, itemList] : homeFaqSchema}
      />

      <Hero modelPath={g1?.path} />
      <Categories products={products} />

      <section
        aria-labelledby="home-featured"
        className="mx-auto max-w-7xl px-4 py-8 md:py-12"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2
            id="home-featured"
            className="text-2xl font-extrabold tracking-tight md:text-3xl"
          >
            Featured products
          </h2>
          {newItems.length > 0 && usedItems.length > 0 && (
            <div
              role="group"
              aria-label="Product condition"
              className="order-last flex w-full rounded-pill bg-slate-100 p-1 sm:order-none sm:mr-auto sm:w-auto"
            >
              {([false, true] as const).map((used) => (
                <button
                  key={String(used)}
                  type="button"
                  aria-pressed={preferUsed === used}
                  aria-controls="home-products"
                  onClick={() => setShowUsed(used)}
                  className="min-h-11 flex-1 whitespace-nowrap rounded-pill px-5 text-sm font-bold text-slate-700 hover:underline aria-pressed:bg-primary aria-pressed:text-white"
                >
                  {used ? "Pre-owned" : "New"}
                </button>
              ))}
            </div>
          )}
          <Link
            to={preferUsed ? PRE_OWNED_PATH : "/products"}
            className={moreLink}
            aria-label={
              preferUsed ? "View all pre-owned products" : "View all products"
            }
          >
            View all{" "}
            <ArrowRight
              className="h-4 w-4 max-[360px]:hidden"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div id="home-products" aria-busy={isLoading}>
          <p className="sr-only" role="status">
            {isLoading
              ? "Loading products"
              : featured.length
                ? `Showing ${count} ${condition} ${count === 1 ? "product" : "products"}`
                : "Visit the catalog for current models and prices."}
          </p>
          {isLoading ? (
            <div className={grid} aria-hidden="true">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="overflow-hidden rounded-lg border">
                  <div className="aspect-square bg-slate-100" />
                  <div className="h-36" />
                </div>
              ))}
            </div>
          ) : featured.length ? (
            <div className={grid}>
              {featured.map(({ product }) => (
                <ProductCard
                  key={product.node.id}
                  product={product}
                  preferUsed={preferUsed}
                  featured
                />
              ))}
            </div>
          ) : (
            <p className="rounded-md bg-slate-100 p-4 text-sm">
              Visit the catalog for current models and prices.{" "}
              <Link to="/products" className={moreLink}>
                Browse all products{" "}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </p>
          )}
        </div>
      </section>

      {brands.length > 0 && (
        <section
          aria-labelledby="home-brands"
          className="border-t border-slate-200 bg-slate-50"
        >
          <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <h2
                id="home-brands"
                className="text-2xl font-extrabold tracking-tight md:text-3xl"
              >
                Brands we carry
              </h2>
              <Link to="/brands" className={moreLink}>
                All brands <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
            <ul className="mt-4 grid grid-cols-3 items-center gap-4 text-center text-sm font-extrabold tracking-tight text-slate-700 sm:text-base lg:flex lg:flex-wrap lg:justify-between xl:text-lg">
              {brands.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <BuyerResources />
    </div>
  );
};

export default Index;
