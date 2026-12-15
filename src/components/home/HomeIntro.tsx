import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  CircuitBoard,
  Cog,
  PawPrint,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRE_OWNED_PATH } from "@/lib/condition";
import { Link } from "@/lib/router-compat";
import type { ShopifyProduct } from "@/lib/shopify";
import { shopifyImageSrcSet, shopifyImageUrl } from "@/lib/shopifyImage";
import { models } from "./catalog";

export function Hero({ modelPath }: { modelPath: string | undefined }) {
  return (
    <section
      aria-labelledby="home-title"
      className="overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-blue-100"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-4 px-4 md:grid-cols-[1.2fr_1fr]">
        <div className="relative z-10 pt-8 md:py-14 lg:py-20">
          <p className="flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-widest text-primary">
            <span aria-hidden="true" className="h-0.5 w-8 bg-blue-600" />
            New &amp; pre-owned
          </p>
          <h1
            id="home-title"
            className="mt-4 text-[clamp(1.8rem,9vw,3.5rem)] font-extrabold leading-[1.08] tracking-tight text-slate-950 md:text-[clamp(2.25rem,4.8vw,4rem)]"
          >
            Robots for research,{" "}
            <span className="block text-primary">industry and home.</span>
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-700 lg:text-lg">
            Shop humanoid robots, robot dogs, robotic arms and accessories.
            Compare prices and order online.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 sm:gap-3">
            <Button
              asChild
              size="lg"
              className="min-h-12 flex-auto rounded-pill px-3 font-bold sm:flex-none sm:px-6"
            >
              <Link to="/products">
                Shop all products{" "}
                <ArrowRight aria-hidden="true" className="max-[360px]:hidden" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="min-h-12 flex-auto rounded-pill border-slate-500 bg-white/70 px-3 font-bold text-primary hover:border-primary hover:bg-white hover:text-primary sm:flex-none sm:px-6"
            >
              <Link to="/buying-guides">
                <BookOpen aria-hidden="true" className="max-[360px]:hidden" />{" "}
                Buying guides
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative flex h-56 items-center justify-center sm:h-72 md:h-full md:min-h-96 lg:min-h-[460px]">
          <svg
            aria-hidden="true"
            viewBox="0 0 500 500"
            fill="none"
            className="pointer-events-none absolute h-[108%] w-full max-w-none text-blue-600 md:h-[125%] md:w-[110%]"
          >
            <circle
              cx="250"
              cy="250"
              r="224"
              stroke="currentColor"
              strokeOpacity=".14"
            />
            <circle
              cx="250"
              cy="250"
              r="214"
              stroke="currentColor"
              strokeOpacity=".35"
              strokeWidth="5"
              strokeDasharray="1 13"
            />
            <circle
              cx="250"
              cy="250"
              r="165"
              stroke="currentColor"
              strokeOpacity=".14"
            />
            <path
              d="M26 250a224 224 0 0 1 112-194M474 250a224 224 0 0 1-112 194"
              stroke="currentColor"
              strokeWidth="2"
            />
            <g fill="currentColor">
              <circle cx="26" cy="250" r="4" />
              <circle cx="474" cy="250" r="4" />
            </g>
          </svg>
          <div
            aria-hidden="true"
            className="absolute bottom-[8%] h-2 w-1/3 rounded-full bg-slate-900/20 blur-md"
          />
          <img
            src="/images/unitree-g1-2.webp"
            alt="Unitree G1 humanoid robot balancing on one leg"
            width={800}
            height={800}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className="absolute h-[90%] w-full object-contain mix-blend-multiply"
          />
          {modelPath && (
            <Link
              to={modelPath}
              className="absolute bottom-5 right-0 inline-flex min-h-11 items-center gap-1 rounded-pill border border-blue-200 bg-white px-3 text-xs font-bold text-primary hover:underline sm:right-6 md:bottom-12 md:right-0 lg:right-8"
            >
              Unitree G1 <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

const categories = [
  {
    title: "Humanoid Robots",
    to: "/products/humanoid-robots",
    handle: models.h2,
    photo: 0,
    icon: Bot,
    crop: "origin-[50%_20%] scale-[3]",
  },
  {
    title: "Quadruped Robots",
    to: "/products/quadruped-robots",
    handle: models.go2,
    photo: 1,
    icon: PawPrint,
    crop: "origin-[50%_80%] scale-[1.2]",
  },
  {
    title: "Robotic Arms",
    to: "/products/robotic-arms",
    handle: models.arm,
    photo: 0,
    icon: Cog,
    crop: "scale-105",
  },
  {
    title: "Robot Accessories",
    to: "/products/robot-accessories",
    handle: models.gripper,
    photo: 0,
    icon: CircuitBoard,
    crop: "",
  },
];

export function Categories({ products }: { products: ShopifyProduct[] }) {
  return (
    <nav
      aria-labelledby="home-categories"
      className="mx-auto max-w-7xl px-4 pt-8 md:pt-10"
    >
      <h2
        id="home-categories"
        className="text-2xl font-extrabold tracking-tight md:text-3xl"
      >
        Shop by category
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5 lg:gap-4">
        {categories.map(({ title, to, handle, photo, icon: Icon, crop }) => {
          const images = products.find(({ node }) => node.handle === handle)
            ?.node.images.edges;
          const url = images?.[photo]?.node.url || images?.[0]?.node.url;
          return (
            <li key={to}>
              <Link
                to={to}
                className="group flex h-full min-h-20 items-center gap-1.5 rounded-md bg-slate-100 p-2 text-sm font-bold leading-snug text-slate-950 max-[360px]:flex-col max-[360px]:text-center md:flex-col md:gap-3 md:bg-transparent md:p-0 md:text-center lg:text-base"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-200 group-hover:bg-blue-100 md:h-28 md:w-28">
                  {url ? (
                    <img
                      src={shopifyImageUrl(url, 160)}
                      srcSet={shopifyImageSrcSet(
                        url,
                        [96, 160, 240, 360, 480, 720],
                      )}
                      sizes={
                        handle === models.h2
                          ? "(min-width: 768px) 336px, 144px"
                          : "(min-width: 768px) 136px, 58px"
                      }
                      alt=""
                      width={160}
                      height={160}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover mix-blend-multiply ${crop}`}
                    />
                  ) : (
                    <Icon
                      aria-hidden="true"
                      className="h-9 w-9 shrink-0 text-primary md:my-auto"
                    />
                  )}
                </span>
                <span className="group-hover:underline">{title}</span>
              </Link>
            </li>
          );
        })}
        <li className="col-span-2 md:col-span-1">
          <Link
            to={PRE_OWNED_PATH}
            className="flex h-full min-h-14 items-center justify-center gap-3 rounded-md bg-primary text-sm font-bold leading-snug text-white hover:underline md:flex-col md:justify-start md:bg-transparent md:text-primary lg:text-base"
          >
            <span className="grid place-items-center rounded-full bg-primary text-white md:h-28 md:w-28">
              <RefreshCw
                className="h-5 w-5 md:h-10 md:w-10"
                aria-hidden="true"
              />
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              Pre-Owned <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </span>
          </Link>
        </li>
      </ul>
    </nav>
  );
}
