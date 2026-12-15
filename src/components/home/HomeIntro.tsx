import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CircuitBoard,
  Cog,
  PawPrint,
} from "lucide-react";
import { PRE_OWNED_PATH } from "@/lib/condition";
import { Link } from "@/lib/router-compat";
import type { ShopifyProduct } from "@/lib/shopify";
import { shopifyImageSrcSet, shopifyImageUrl } from "@/lib/shopifyImage";
import { models, type homeSelection } from "./catalog";

// Keep these crops tied to the reviewed photos, even if a gallery is reordered.
function photo(product: ShopifyProduct | undefined, filename: string) {
  return product?.node.images.edges.find(({ node }) =>
    node.url.split("?")[0]?.endsWith(`/${filename}`),
  )?.node.url;
}

export function Hero({ items }: { items: ReturnType<typeof homeSelection> }) {
  const go2 = items.find(({ product }) => product.node.handle === models.go2);
  const detail = photo(go2?.product, "go2_4.jpg");
  const model = detail
    ? go2
    : items.find(({ product }) => product.node.handle === models.g1);

  return (
    <section aria-labelledby="home-title" className="rm-hero">
      <div className="rm-frame">
        <div className="rm-intro">
          <h1 id="home-title">
            Humanoid robots <span className="block">&amp; robot dogs</span>
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-balance text-slate-700 lg:mt-5 lg:text-lg">
            Shop new and pre-owned models, robotic arms and accessories.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold md:gap-x-6 lg:mt-7 lg:text-[15px]">
            <Link
              to="/products"
              className="rm-buy inline-flex min-h-12 items-center justify-center gap-3 bg-primary px-5 text-primary-foreground hover:bg-slate-900 max-[360px]:px-3 lg:px-6"
            >
              Shop all products <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <Link
              to="/buying-guides"
              className="inline-flex min-h-12 items-center underline decoration-1 underline-offset-[6px] hover:text-primary hover:decoration-2"
            >
              Buying guides
            </Link>
          </div>
        </div>
      </div>

      <div className={detail ? "rm-portrait" : "rm-portrait rm-full"}>
        <img
          src={
            detail ? shopifyImageUrl(detail, 800) : "/images/unitree-g1-2.webp"
          }
          srcSet={
            detail
              ? shopifyImageSrcSet(detail, [360, 480, 640, 800])
              : undefined
          }
          sizes={
            detail
              ? "(min-width: 1600px) 800px, (min-width: 640px) 50vw, (min-width: 410px) 352px, 86vw"
              : undefined
          }
          alt={
            detail
              ? "Close-up of the Unitree Go2 Pro robot dog"
              : "Unitree G1 humanoid robot balancing on one leg"
          }
          width={800}
          height={800}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        {model && (
          <Link to={model.path} className="rm-caption">
            {detail ? "Unitree Go2 Pro" : "Unitree G1"}
            <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        )}
      </div>
    </section>
  );
}

const categories = [
  {
    label: "Humanoids",
    to: "/products/humanoid-robots",
    handle: models.r1,
    file: "unitree-r1-humanoid-robot-grey-01_92f2ef13-21b1-4ff1-9d3a-c2062295d086.jpg",
    crop: "rm-humanoid",
    icon: Bot,
  },
  {
    label: "Robot dogs",
    to: "/products/quadruped-robots",
    handle: models.go2,
    file: "go2_5.jpg",
    crop: "rm-dog",
    icon: PawPrint,
  },
  {
    label: "Robotic arms",
    to: "/products/robotic-arms",
    handle: models.arm,
    file: "z1-arm.jpg",
    crop: "rm-arm",
    icon: Cog,
  },
  {
    label: "Accessories",
    to: "/products/robot-accessories",
    handle: models.gripper,
    file: "unitree-g1-gripper.jpg",
    crop: "rm-gripper",
    icon: CircuitBoard,
  },
];

export function Categories({ products }: { products: ShopifyProduct[] }) {
  return (
    <nav aria-labelledby="home-categories" className="rm-frame pt-6 md:pt-10">
      <div className="rm-heading">
        <h2 id="home-categories">Shop by category</h2>
        <Link to={PRE_OWNED_PATH} className="rm-link">
          Pre-owned <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </div>
      <ul className="rm-grid">
        {categories.map(({ label, to, handle, file, crop, icon: Icon }) => {
          const product = products.find(({ node }) => node.handle === handle);
          const url = photo(product, file);
          return (
            <li key={to}>
              <Link className="rm-category" to={to}>
                {label}
                <span className="rm-detail" aria-hidden="true">
                  {url ? (
                    <img
                      className={crop}
                      src={shopifyImageUrl(url, 400)}
                      srcSet={shopifyImageSrcSet(
                        url,
                        [180, 240, 300, 400, 500, 600, 800],
                      )}
                      sizes={
                        handle === models.r1
                          ? "auto, (min-width: 1280px) 600px, (min-width: 768px) 48vw, 96vw"
                          : "auto, (min-width: 1280px) 300px, (min-width: 768px) 24vw, 48vw"
                      }
                      alt=""
                      width={400}
                      height={400}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <Icon
                      className="absolute right-4 bottom-4 size-10 text-slate-500"
                      strokeWidth={1.5}
                    />
                  )}
                </span>
                <ArrowUpRight aria-hidden="true" size={20} strokeWidth={1.7} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
