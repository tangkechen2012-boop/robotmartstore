import { Link } from "@/lib/router-compat";
import { Seo } from "@/components/Seo";
import { useShopifyProducts } from "@/hooks/useShopifyProducts";
import { LISTING_LIMIT } from "@/lib/condition";
import { brandLetter, catalogBrands, type CatalogBrand } from "@/lib/brands";

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const BrandsPage = () => {
  const { data: products = [], isLoading } = useShopifyProducts(LISTING_LIMIT);
  const brands = catalogBrands(products);
  const byLetter: Record<string, CatalogBrand[]> = {};
  for (const b of brands) (byLetter[brandLetter(b.name)] ??= []).push(b);
  const letters = [...ALPHA, "#"].filter((l) => byLetter[l]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Seo
        title="Robotics Brands — RobotMart"
        description="Robotics brands currently listed in the RobotMart catalog, from humanoid and quadruped robots to dexterous hands and accessories."
        path="/brands"
      />
      <h1 className="text-3xl font-bold mb-2">Brands</h1>
      <p className="text-muted-foreground mb-6">Brands with products currently listed in our catalog.</p>

      <nav aria-label="Brands A to Z" className="flex flex-wrap gap-1 mb-8">
        {ALPHA.map((letter) =>
          byLetter[letter] ? (
            <a
              key={letter}
              href={`#brand-${letter}`}
              className="w-8 h-8 flex items-center justify-center rounded text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {letter}
            </a>
          ) : (
            <span
              key={letter}
              aria-hidden="true"
              className="w-8 h-8 flex items-center justify-center rounded text-sm font-medium bg-muted text-muted-foreground/60"
            >
              {letter}
            </span>
          ),
        )}
      </nav>

      {isLoading && !brands.length ? (
        <p className="text-sm text-muted-foreground">Loading brands…</p>
      ) : !brands.length ? (
        <p className="text-sm text-muted-foreground">
          No brands are currently listed. <Link to="/products" className="text-primary hover:underline">Browse all products</Link>.
        </p>
      ) : (
        <div className="space-y-6">
          {letters.map((letter) => (
            <section key={letter} id={`brand-${letter}`} className="scroll-mt-20">
              <h2 className="text-lg font-bold border-b pb-1 mb-3">{letter}</h2>
              <ul className="grid sm:grid-cols-2 gap-3">
                {(byLetter[letter] ?? []).map((brand) => (
                  <li key={brand.name}>
                    <Link
                      to={`/products?${new URLSearchParams({ brand: brand.name }).toString()}`}
                      className="block border rounded-md p-4 hover:shadow-xs hover:border-primary/40 transition"
                    >
                      <h3 className="font-semibold text-sm">{brand.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {brand.count} product{brand.count === 1 ? "" : "s"} listed
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default BrandsPage;
