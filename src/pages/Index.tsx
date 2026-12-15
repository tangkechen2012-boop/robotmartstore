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
} from "@/components/home/catalog";
import { Categories, Hero } from "@/components/home/HomeIntro";
import { BuyerResources } from "@/components/home/BuyerResources";

// Keep the full artwork. Widths balance the marks, padding aligns their lettering.
// The two white SVGs need brightness-0 on the light background.
const brandLogos: Record<
  string,
  { file: string; width: number; className: string }
> = {
  Unitree: { file: "unitree.svg", width: 108, className: "max-w-[90%]" },
  LinkerBot: {
    file: "linkerbot.png",
    width: 174,
    className: "pt-1 pl-1 brightness-75 contrast-200 sm:pl-2",
  },
  AGIBOT: {
    file: "agibot.png",
    width: 132,
    className: "pb-1 brightness-75 contrast-200 sm:pb-1.5",
  },
  "Booster Robotics": {
    file: "booster.svg",
    width: 104,
    className: "max-w-[90%]",
  },
  "Daimon Robotics": {
    file: "daimon-robotics.svg",
    width: 102,
    className: "max-w-[68%]",
  },
  DOBOT: { file: "dobot.svg", width: 88, className: "max-w-[78%]" },
  "Limx Dynamics": {
    file: "limx-dynamics.svg",
    width: 96,
    className: "max-w-[86%] pb-1 brightness-0",
  },
  "UBTECH Robotics": {
    file: "ubtech.svg",
    width: 94,
    className: "max-w-[64%] pt-0.5 brightness-0",
  },
  WEILAN: { file: "weilan.png", width: 102, className: "max-w-[90%]" },
};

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

      <Hero items={newItems} />
      <Categories products={products} />

      <section
        aria-labelledby="home-featured"
        className="rm-frame py-8 md:py-12"
      >
        <div className="rm-heading">
          <h2 id="home-featured">Featured products</h2>
          {newItems.length > 0 && usedItems.length > 0 && (
            <div
              role="group"
              aria-label="Product condition"
              className="rm-conditions order-last flex w-full gap-5 sm:order-none sm:mr-auto sm:ml-5 sm:w-auto sm:gap-4"
            >
              {([false, true] as const).map((used) => (
                <button
                  key={String(used)}
                  type="button"
                  aria-pressed={preferUsed === used}
                  aria-controls="home-products"
                  onClick={() => setShowUsed(used)}
                >
                  {used ? "Pre-owned" : "New"}
                </button>
              ))}
            </div>
          )}
          <Link
            to={preferUsed ? PRE_OWNED_PATH : "/products"}
            className="rm-link"
            aria-label={
              preferUsed ? "View all pre-owned products" : "View all products"
            }
          >
            View all <ArrowRight size={16} aria-hidden="true" />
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
            <div className="rm-grid" aria-hidden="true">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="overflow-hidden rounded-xl">
                  <div className="rm-photo" />
                  <div className="h-36" />
                </div>
              ))}
            </div>
          ) : featured.length ? (
            <div className="rm-grid">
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
            <p className="rounded-xl bg-slate-100 p-4 text-sm">
              Visit the catalog for current models and prices.{" "}
              <Link to="/products" className="rm-link">
                Browse all products{" "}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </p>
          )}
        </div>
      </section>

      {brands.length > 0 && (
        <section aria-labelledby="home-brands" className="rm-frame">
          <div className="border-t border-slate-200 pt-4 pb-8 md:pt-6 md:pb-10">
            <div className="rm-heading">
              <h2 id="home-brands">Brands we carry</h2>
              <Link to="/brands" className="rm-link">
                All brands <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <ul
              role="list"
              className="grid grid-cols-[1fr_1.35fr_1fr] items-center gap-x-2 gap-y-3 text-center text-sm font-semibold text-slate-700 sm:grid-cols-3 md:gap-y-5 lg:flex lg:justify-between lg:gap-x-6"
            >
              {brands.map((name) => {
                const logo =
                  brandLogos[name === "Unitree Robotics" ? "Unitree" : name];
                return (
                  <li key={name} translate="no" className="min-w-0">
                    {logo ? (
                      <img
                        src={`/images/brand-logos/${logo.file}`}
                        alt={name}
                        width={logo.width}
                        height={40}
                        loading="lazy"
                        decoding="async"
                        className={`mx-auto h-10 object-contain opacity-80 grayscale lg:max-w-full ${logo.className}`}
                      />
                    ) : (
                      name
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <BuyerResources />
    </div>
  );
};

export default Index;
