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

// Keep the reserved frame empty until the query settles. A cold load should
// never eagerly fetch both the fallback and the catalogue hero.
export function Hero({
  items,
}: {
  items: ReturnType<typeof homeSelection> | undefined;
}) {
  const go2 = items?.find(({ product }) => product.node.handle === models.go2);
  const detail = photo(go2?.product, "go2_4.jpg");
  const model = detail
    ? go2
    : items?.find(({ product }) => product.node.handle === models.g1);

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
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 max-[360px]:gap-x-3 text-sm font-semibold md:gap-x-6 lg:mt-7 lg:text-[15px]">
            <Link
              to="/products"
              className="rm-buy inline-flex min-h-12 items-center justify-center gap-2.5 bg-primary px-5 text-primary-foreground hover:bg-slate-900 max-[360px]:px-3 lg:px-6"
            >
              Shop all products <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <Link
              to="/buying-guides"
              className="rm-guide inline-flex min-h-12 items-center underline underline-offset-[5px]"
            >
              Buying guides
            </Link>
          </div>
        </div>
      </div>

      <div className={detail ? "rm-portrait" : "rm-portrait rm-full"}>
        {items && (
          <img
            src={
              detail
                ? shopifyImageUrl(detail, 800)
                : "/images/unitree-g1-2.webp"
            }
            srcSet={
              detail
                ? shopifyImageSrcSet(detail, [360, 480, 640, 720, 800])
                : undefined
            }
            sizes={
              detail
                ? "(min-width: 1440px) 720px, (min-width: 640px) 50vw, (min-width: 430px) 352px, 82vw"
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
        )}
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
    file: "01-go2-pro-main.png",
    crop: "rm-dog",
    icon: PawPrint,
  },
  {
    label: "Arms & hands",
    to: "/products/robotic-arms-and-hands",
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

export function Categories({
  products,
}: {
  products: ShopifyProduct[] | undefined;
}) {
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
          const product = products?.find(({ node }) => node.handle === handle);
          const url = handle === models.go2
            ? product?.node.images.edges[0]?.node.url
            : photo(product, file);
          return (
            <li key={to}>
              <Link className="rm-category" to={to}>
                <span className="rm-label">{label}</span>
                <span className="rm-detail" aria-hidden={handle === models.go2 ? undefined : true}>
                  {url ? (
                    <img
                      className={crop}
                      src={shopifyImageUrl(url, 400)}
                      srcSet={shopifyImageSrcSet(
                        url,
                        handle === models.arm
                          ? [300, 400, 600, 800]
                          : [180, 240, 300, 360, 400, 468, 540, 600, 720, 800],
                      )}
                      sizes={
                        handle === models.arm
                          ? "(min-width: 1280px) 298px, (min-width: 768px) calc(24vw - 7px), calc(50vw - 22px)"
                          : handle === models.r1
                            ? "auto, (min-width: 1280px) 506px, (min-width: 768px) 40vw, calc(85vw - 37px)"
                            : "auto, (min-width: 1280px) 268px, (min-width: 768px) 21.6vw, calc(45vw - 20px)"
                      }
                      alt={handle === models.go2 ? "Unitree Go2 Pro quadruped robot dog" : ""}
                      width={400}
                      height={400}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    products && (
                      <Icon
                        className="absolute top-1/2 left-1/2 size-10 -translate-1/2 text-slate-600"
                        strokeWidth={1.5}
                      />
                    )
                  )}
                </span>
                <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.8} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
