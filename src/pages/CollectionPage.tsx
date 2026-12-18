import { useShopifyProducts, useShopifyProductByHandle } from "@/hooks/useShopifyProducts";
import { ProductCard } from "@/components/ProductCard";
import { useParams, Link, useSearchParams, Navigate, useLocation } from "@/lib/router-compat";
import { useState, useMemo } from "react";
import {
  BadgeCheck,
  Bot,
  Camera,
  ChevronRight,
  CircuitBoard,
  ClipboardCheck,
  Code2,
  Cpu,
  GraduationCap,
  Hand,
  House,
  Recycle,
  SlidersHorizontal,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Seo } from "@/components/Seo";
import { CollectionFilterSidebar, EMPTY_FILTERS, FilterState, applyFilters } from "@/components/CollectionFilterSidebar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { COLLECTION_HANDLES, COLLECTION_LABELS, isCollectionHandle, legacyProductPath, type CollectionHandle } from "@/lib/seoRoutes";
import { COLLECTION_DESCRIPTIONS, SUBCATEGORIES, TAG_COLLECTION_QUERIES, collectionProducts, subcategoryFor } from "@/lib/catalogCollections";
import { PopularModelLinks } from "@/components/PopularModelLinks";
import { LISTING_LIMIT, selectListingVariant } from "@/lib/condition";
import type { ShopifyProduct } from "@/lib/shopify";

const COLLECTION_GUIDES: Record<CollectionHandle, {
  eyebrow: string;
  title: string;
  description: string;
  metaDescription?: string;
  ctaLabel: string;
  highlights: string[];
  buyerCards: { title: string; text: string; icon: typeof GraduationCap }[];
  faqs: { q: string; a: string }[];
}> = {
  "humanoid-robots": {
    eyebrow: "Humanoid robot sourcing",
    title: "Humanoid robots for education, research, and enterprise pilots",
    description:
      "Compare humanoid platforms for embodied AI, manipulation, locomotion, HRI, and robotics lab programs. Priced products list their price and can be purchased on the product page. Contact us for configuration guidance.",
    ctaLabel: "Contact us about humanoid robots",
    highlights: [
      "G1, EDU, fixed-base, and enterprise configurations require different procurement checks",
      "PO, wire transfer, deposit, and freight terms can be reviewed before purchase",
      "Supplier confirmation is required before fixed delivery dates or support terms are promised",
    ],
    buyerCards: [
      {
        icon: GraduationCap,
        title: "Education and research",
        text: "Platforms for robotics courses, embodied AI labs, locomotion, perception, and manipulation experiments.",
      },
      {
        icon: Code2,
        title: "Development stack",
        text: "Prioritize SDK, ROS/ROS2, Python/C++, simulation, sensors, compute, and documentation fit.",
      },
      {
        icon: Truck,
        title: "Procurement reality",
        text: "Review freight, batteries, and application support requirements before purchase.",
      },
    ],
    faqs: [
      {
        q: "Can I buy humanoid robots directly?",
        a: "Priced humanoid robots show their listed price and Add to Cart on the product page. Contact us for custom configurations or products that are currently unavailable.",
      },
      {
        q: "Can schools or labs use purchase orders?",
        a: "RobotMart can prepare product details for internal procurement review, including model, configuration, delivery notes, and payment terms. Contact us with your requirements.",
      },
      {
        q: "What should buyers compare before choosing a humanoid robot?",
        a: "Compare development access, SDK/ROS support, compute module, sensors, included accessories, application fit, training needs, and supplier support.",
      },
    ],
  },
  "quadruped-robots": {
    eyebrow: "Quadruped robot sourcing",
    title: "Quadruped robots for research, inspection, and field development",
    description:
      "Source quadruped platforms for education, mobility research, inspection pilots, sensor integration, and autonomous navigation projects.",
    ctaLabel: "Contact us about quadruped robots",
    highlights: [
      "Confirm payload, sensors, battery, controller, and SDK needs before purchase",
      "Inspection and field deployments may require accessories, training, and spare parts",
      "Shipping terms depend on battery configuration, package size, and destination",
    ],
    buyerCards: [
      {
        icon: GraduationCap,
        title: "Research and teaching",
        text: "Use quadrupeds for locomotion, navigation, reinforcement learning, and robotics demonstrations.",
      },
      {
        icon: Code2,
        title: "Integration projects",
        text: "Evaluate compute, sensors, ROS support, payloads, and API access before choosing a model.",
      },
      {
        icon: Truck,
        title: "Delivery planning",
        text: "Review battery shipping, spare parts, and configuration requirements before purchase.",
      },
    ],
    faqs: [
      {
        q: "Can quadruped robots be used for inspection?",
        a: "Yes, but payload, sensors, connectivity, battery runtime, terrain, and safety requirements should be confirmed before purchase.",
      },
      {
        q: "Do all quadruped robots support development?",
        a: "No. Development access varies by model and edition, so SDK, ROS, API, and compute options should be checked before purchase.",
      },
    ],
  },
  "robot-accessories": {
    eyebrow: "Robotics components and accessories",
    title: "Robot Accessories & Parts",
    description: "Find sensors, batteries, controllers, mounts, and protective parts for robotics labs and integration teams.",
    metaDescription:
      "Find manipulation hardware, sensors, end effectors, batteries, chargers, and development accessories for robotics labs and integration teams.",
    ctaLabel: "Contact us about accessories",
    highlights: [
      "Check the robot model and edition before choosing a battery, controller, or mount",
      "Sensors may require integration support and documentation review",
      "Priced accessories are available through Add to Cart and direct checkout",
    ],
    buyerCards: [
      {
        icon: ClipboardCheck,
        title: "Compatibility check",
        text: "Confirm mechanical, electrical, software, and control interface fit before purchase.",
      },
      {
        icon: Code2,
        title: "Developer readiness",
        text: "Review SDK, API, ROS, sample code, and documentation for lab or integration use.",
      },
      {
        icon: BadgeCheck,
        title: "Fulfillment readiness",
        text: "View listed prices and availability on each accessory product page.",
      },
    ],
    faqs: [
      {
        q: "Can RobotMart source dexterous robot hands?",
        a: "Yes. We request supplier confirmation for pricing, interfaces, SDK, documentation, compatibility, and lead time before purchase.",
      },
      {
        q: "Which accessories can be direct-sale?",
        a: "Accessories with a listed price can be purchased on the product page using Add to Cart and direct checkout.",
      },
    ],
  },
  "robot-ai-brains": {
    eyebrow: "Robot compute hardware",
    title: "Robot AI brains for perception, planning and embodied AI",
    description:
      "Compare AI compute modules and embodied AI controllers that run perception, planning and control on the robot. Browse Seeed Studio reComputer Robotics systems built on NVIDIA Jetson, the NVIDIA Jetson AGX Thor Developer Kit and the D-Robotics RDK S100 Development Kit. Each product lists its price and can be purchased on the product page.",
    metaDescription:
      "Shop robot AI brains: AI compute modules and embodied AI controllers such as Seeed Studio reComputer Robotics, NVIDIA Jetson AGX Thor and D-Robotics RDK S100 for robot development.",
    ctaLabel: "Contact us about robot AI brains",
    highlights: [
      "Match AI performance, memory and power budget to the models your robot will run",
      "Check camera inputs, CAN, Ethernet and USB against the sensors and actuators you plan to connect",
      "Each unit is re-inspected before shipping. Estimated arrival is about 30 days.",
    ],
    buyerCards: [
      {
        icon: Code2,
        title: "Edge AI development",
        text: "Run perception and control models on the robot with Seeed Studio reComputer Robotics systems powered by NVIDIA Jetson Orin modules.",
      },
      {
        icon: Cpu,
        title: "High-performance robotics compute",
        text: "The NVIDIA Jetson AGX Thor Developer Kit provides up to 2070 FP4 TFLOPS with 128GB of memory for humanoid robots and physical AI.",
      },
      {
        icon: CircuitBoard,
        title: "Camera-rich robots",
        text: "The reComputer Robotics J5012 with GMSL Extension Board offers 8x GMSL2 camera inputs, and the D-Robotics RDK S100 provides MIPI CSI-2 camera inputs.",
      },
    ],
    faqs: [
      {
        q: "What is a robot AI brain?",
        a: "It is the onboard computer that runs a robot's AI models for perception, planning and control. These AI compute modules and embodied AI controllers connect to cameras, sensors and actuators through interfaces such as Ethernet, USB, CAN and camera inputs.",
      },
      {
        q: "Can I buy these developer kits directly?",
        a: "Yes. Each listing shows its price and Add to Cart on the product page, so you can check out directly. Each unit is re-inspected before shipping. Estimated arrival is about 30 days.",
      },
    ],
  },
  "pre-owned": {
    eyebrow: "Pre-Owned robotics inventory",
    title: "Pre-Owned & tested robots — inspected inventory",
    description:
      "Source tested pre-owned humanoid and quadruped robots for education, research, and pilot deployments. Each used unit is unique. View its listed price, condition, configuration, and accessories on the product page and purchase directly.",
    ctaLabel: "Contact us about pre-owned units",
    highlights: [
      "Each used unit is sold based on actual condition, configuration, and supplier availability",
      "Review exact model edition, accessories, battery and joint status, photos, and test video in the listing",
      "Each unit is re-inspected before shipping. Estimated arrival is about 30 days.",
    ],
    buyerCards: [
      {
        icon: ClipboardCheck,
        title: "Condition verification",
        text: "Battery health, joint condition, sensor status, controller, charger, and original accessories are confirmed before purchase.",
      },
      {
        icon: Truck,
        title: "Freight and shipping",
        text: "Each unit is re-inspected before shipping. Estimated arrival is about 30 days. Shipping is confirmed at checkout.",
      },
      {
        icon: BadgeCheck,
        title: "Support boundaries",
        text: "Review the listing condition and the Inspection & Returns section on the product page.",
      },
    ],
    faqs: [
      {
        q: "Can I buy pre-owned inventory directly?",
        a: "Yes. Priced pre-owned listings show the listed price and Add to Cart on the product page. Review the condition, accessories, and Inspection & Returns information before purchasing.",
      },
      {
        q: "When will my order arrive?",
        a: "Each unit is re-inspected before shipping. Estimated arrival is about 30 days. Shipping is confirmed at checkout.",
      },
    ],
  },
  "robotic-arms-and-hands": {
    eyebrow: "Robot manipulation hardware",
    title: "Robotic arms, dexterous hands, and grippers",
    description: COLLECTION_DESCRIPTIONS["robotic-arms-and-hands"],
    ctaLabel: "Contact us about arms and hands",
    highlights: [
      "Identify the objects to handle and the movements the task requires",
      "Check the mounting interface, power supply, and control software for your robot",
      "For a dexterous hand, check the model, drive type, and left or right configuration",
    ],
    buyerCards: [
      {
        icon: ClipboardCheck,
        title: "Robotic arms",
        text: "For the Unitree Z1, measure the distance from the planned mounting point to the objects the arm needs to reach.",
      },
      {
        icon: Hand,
        title: "Dexterous hands",
        text: "For tasks such as pinching a connector or repositioning a part in the palm, compare how each LinkerBot hand controls individual fingers.",
      },
      {
        icon: BadgeCheck,
        title: "Grippers",
        text: "For the Unitree G1 gripper, check the wrist mount, connectors, and control software against your G1 configuration.",
      },
    ],
    faqs: [
      {
        q: "How do I choose between a dexterous hand and a gripper?",
        a: "A gripper can work well for picking up similar objects repeatedly. Consider a dexterous hand if you need to reposition an object with individual fingers.",
      },
      {
        q: "Will a hand or gripper fit any robotic arm?",
        a: "Compatibility depends on the specific models. Compare the wrist mount, electrical connections, and control interface of both parts.",
      },
    ],
  },
  "consumer-robots": {
    eyebrow: "Robots for everyday use",
    title: "Consumer robots for companionship and photography",
    description: COLLECTION_DESCRIPTIONS["consumer-robots"],
    ctaLabel: "Contact us about consumer robots",
    highlights: [
      "Consider where the robot will move, from indoor rooms to an outdoor path",
      "Check which features use a mobile app and which work directly on the robot",
      "For a camera robot, match the wheel options to the surface you plan to film on",
    ],
    buyerCards: [
      {
        icon: House,
        title: "Family companions",
        text: "Drive the Enabot EBO Air 2 Plus between rooms with the EBO Home app to check on a pet or make a video call.",
      },
      {
        icon: Camera,
        title: "Camera robots",
        text: "The Mondo Robotics Beni films from ground level. In good light it can follow a person or dog, making it useful for filming a run or practice session.",
      },
    ],
    faqs: [
      {
        q: "Which Beni bundle should I choose for filming on grass or gravel?",
        a: "The Explore Combo includes off-road wheels for short grass, gravel, and packed dirt. The Standard Combo comes with wheels for smooth surfaces.",
      },
    ],
  },
};

const EmptyCategoryMessage = () => (
  <>
    <p className="font-semibold text-lg mb-3">No products are currently listed in this category.</p>
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="outline" asChild><Link to="/products">Browse all products</Link></Button>
      <Button variant="outline" asChild><Link to="/contact">Contact us</Link></Button>
    </div>
  </>
);

const AllProductsView = () => {
  const [searchParams] = useSearchParams();
  const q = (searchParams.get("q") || "").trim();
  // Reuse the /brands product pool: Shopify text search for Unitree also
  // returns Unitree Robotics. A directory click must match its exact count.
  const brand = (searchParams.get("brand") || "").trim();
  const { data, isLoading } = useShopifyProducts(LISTING_LIMIT, q || undefined);
  const products = brand ? data?.filter(({ node }) => node.vendor.trim() === brand) : data;
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Seo
        title={brand ? `${brand} Products — RobotMart` : q ? `Search: ${q} — RobotMart` : "All Robotics Products — RobotMart"}
        description={
          brand ? `Browse ${brand} products listed at RobotMart.` : q
            ? `Robotics products matching "${q}" across humanoid robots, quadruped systems, and accessories at RobotMart.`
            : "Browse humanoid robots, quadruped systems, dexterous hands, sensors, and developer hardware at RobotMart."
        }
        path="/products"
      />
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
        <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">All Products</span>
      </nav>
      <section className="mb-8 rounded-lg border bg-secondary/30 p-5 md:p-7">
        <p className="text-sm font-semibold text-primary">
          {brand ? <Link to="/brands" className="hover:underline">All brands</Link> : q ? "Search results" : "Robotics catalog"}
        </p>
        <h1 className="mt-2 text-2xl md:text-4xl font-extrabold tracking-tight">
          {brand ? `${brand} products` : q ? `Results for "${q}"` : "All robotics products"}
        </h1>
        <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed max-w-3xl">
          {brand ? "Browse this brand or choose a category to see products from all brands." : q
            ? "Showing products that match your search across the RobotMart catalog. Refine your query or browse a category below."
            : "Browse humanoid robots, quadruped robots, robot accessories, and developer hardware. Products with a listed price are available through Add to Cart and direct checkout on the product page."}
        </p>
      </section>

      <section className="mb-8 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {COLLECTION_HANDLES.map((h) => {
          const isPreOwned = h === "pre-owned";
          return (
            <Link
              key={h}
              to={`/products/${h}`}
              className={`rounded-lg border bg-card p-4 hover:border-primary hover:bg-secondary/40 transition-colors ${isPreOwned ? "border-accent/40" : ""}`}
            >
              <div className={`h-9 w-9 rounded-md flex items-center justify-center mb-3 ${isPreOwned ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}>
                {isPreOwned ? <Recycle className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <p className="font-semibold text-sm">{COLLECTION_LABELS[h]}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {isPreOwned ? "Tested used units →" : "Browse collection →"}
              </p>
            </Link>
          );
        })}
      </section>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="border rounded-md overflow-hidden animate-pulse">
              <div className="aspect-square bg-muted" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard key={product.node.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border rounded-md bg-muted/30">
          <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <EmptyCategoryMessage />
        </div>
      )}
    </div>
  );
};

const CollectionPage = () => {
  const { slug } = useParams<{ slug: string }>();
  if (!slug) return <AllProductsView />;
  if (!isCollectionHandle(slug)) return <ProductHandleFallback slug={slug} />;
  // Reset local brand and price filters when navigating between collections.
  return <CategoryView key={slug} handle={slug} />;
};

function CategoryView({ handle }: { handle: CollectionHandle }) {
  const { data, isLoading } = useShopifyProducts(LISTING_LIMIT, TAG_COLLECTION_QUERIES[handle]);
  const products = useMemo(() => collectionProducts(handle, data ?? []), [handle, data]);
  const preferUsed = handle === "pre-owned";
  const guide = COLLECTION_GUIDES[handle];
  // The accessories navigation label changed, but the existing page title stays the same.
  const collectionTitle = handle === "robot-accessories" ? "Robot Accessories" : COLLECTION_LABELS[handle];
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const sortBy = searchParams.get("sort") || "featured";

  const groups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      const key = subcategoryFor(handle, product);
      if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Object.entries(SUBCATEGORIES[handle])
      .map(([key, label]) => ({ key, label, count: counts.get(key) ?? 0 }))
      .filter(({ count }) => count > 0);
  }, [handle, products]);

  // Old or empty filters must not blank a collection.
  const activeCategory = groups.find(({ key }) => key === searchParams.get("category"))?.key ?? "all";
  const groupProducts = useMemo(
    () => activeCategory === "all" ? products : products.filter((p) => subcategoryFor(handle, p) === activeCategory),
    [products, activeCategory, handle],
  );

  const filteredProducts = useMemo(
    () => applyFilters(groupProducts, filters, preferUsed),
    [groupProducts, filters, preferUsed]
  );

  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    const priceOf = (p: ShopifyProduct) => selectListingVariant(p.node, { preferUsed }).priceAmount;
    switch (sortBy) {
      case "price-asc": return list.sort((a, b) => priceOf(a) - priceOf(b));
      case "price-desc": return list.sort((a, b) => priceOf(b) - priceOf(a));
      case "title-asc": return list.sort((a, b) => (a.node.title || "").localeCompare(b.node.title || ""));
      case "title-desc": return list.sort((a, b) => (b.node.title || "").localeCompare(a.node.title || ""));
      default: return list;
    }
  }, [filteredProducts, sortBy, preferUsed]);

  const handleCategoryClick = (key: string) => {
    setFilters(EMPTY_FILTERS);
    const next = new URLSearchParams(searchParams);
    if (key === "all") {
      next.delete("category");
    } else {
      next.set("category", key);
    }
    setSearchParams(next);
  };

  const handleSortChange = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === "featured") next.delete("sort"); else next.set("sort", value);
    setSearchParams(next);
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.robotmart.store/" },
      { "@type": "ListItem", position: 2, name: "Products", item: "https://www.robotmart.store/products" },
      { "@type": "ListItem", position: 3, name: collectionTitle, item: `https://www.robotmart.store/products/${handle}` },
    ],
  };
  const itemListLd = sortedProducts.length
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: collectionTitle,
        numberOfItems: sortedProducts.length,
        itemListElement: sortedProducts.slice(0, 20).map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `https://www.robotmart.store${selectListingVariant(p.node, { preferUsed }).path}`,
          name: p.node.title,
        })),
      }
    : null;
  const faqLd = guide?.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: guide.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;
  const jsonLd = [breadcrumbLd, itemListLd, faqLd].filter(Boolean) as Record<string, unknown>[];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Seo
        title={`${collectionTitle} — RobotMart`}
        description={guide.metaDescription ?? guide.description}
        path={`/products/${handle}`}
        jsonLd={jsonLd}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
        <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/products" className="hover:text-foreground transition-colors">Products</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">
          {collectionTitle}
        </span>
      </nav>

      {/* Header */}
      {guide && (
        <section className="mb-8 rounded-lg border bg-secondary/30 p-5 md:p-7">
          <div className="grid lg:grid-cols-[1fr_360px] gap-8">
            <div>
              <p className="text-sm font-semibold text-primary">{guide.eyebrow}</p>
              <h1 className="mt-2 text-2xl md:text-4xl font-extrabold tracking-tight">{guide.title}</h1>
              <p className="mt-4 text-sm md:text-base text-muted-foreground leading-relaxed max-w-3xl">
                {guide.description}
                {handle === "robot-accessories" && (
                  <>
                    {" "}For dexterous hands and grippers, see{" "}
                    <Link className="underline" to="/products/robotic-arms-and-hands">Robotic Arms &amp; Hands</Link>.
                  </>
                )}
              </p>
              <div className="mt-5 flex flex-col sm:flex-row gap-3">
                <Button asChild>
                  <Link to="/contact">
                    {guide.ctaLabel}
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/procurement">View procurement process</Link>
                </Button>
              </div>
            </div>
            <div className="rounded-lg border bg-background p-4">
              <h2 className="font-bold">Buying notes</h2>
              <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
                {guide.highlights.map((item) => (
                  <li key={item} className="flex gap-2">
                    <BadgeCheck className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {guide && (
        <section className={`mb-8 grid ${handle === "consumer-robots" ? "md:grid-cols-2" : "md:grid-cols-3"} gap-4`}>
          {guide.buyerCards.map((card) => (
            <article key={card.title} className="rounded-lg border bg-card p-5">
              <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center mb-4">
                <card.icon className="h-5 w-5" />
              </div>
              <h2 className="font-bold">{card.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{card.text}</p>
            </article>
          ))}
        </section>
      )}

      {/* Category filters */}
      {groups.length > 1 && (
        <div role="group" aria-label="Filter by subcategory" className="mb-6 flex flex-wrap gap-2">
          {[{ key: "all", label: "All", count: products.length }, ...groups].map(({ key, label, count }) => (
            <button
              key={key}
              type="button"
              aria-pressed={activeCategory === key}
              onClick={() => handleCategoryClick(key)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                activeCategory === key
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:bg-secondary/50"
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>
      )}

      {handle === "pre-owned" && (
        <PopularModelLinks intro="Looking for a new unit? These are the Unitree models buyers ask about most." />
      )}

      {/* Products grid + filter sidebar */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="border rounded-md overflow-hidden animate-pulse">
              <div className="aspect-square bg-muted" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-6">
          <div className="hidden lg:block">
            <CollectionFilterSidebar
              preferUsed={preferUsed}
              products={groupProducts}
              filters={filters}
              onChange={setFilters}
            />
          </div>
          <div>
            <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{sortedProducts.length}</span> of {groupProducts.length} products
              </p>
              <div className="flex items-center gap-2">
                <label className="text-xs text-muted-foreground hidden sm:block" htmlFor="sort-by">Sort:</label>
                <select
                  id="sort-by"
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                  aria-label="Sort products"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="title-asc">Name: A–Z</option>
                  <option value="title-desc">Name: Z–A</option>
                </select>
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="lg:hidden">
                      <SlidersHorizontal className="h-4 w-4 mr-2" /> Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[300px] sm:w-[340px] p-0 overflow-y-auto">
                    <SheetHeader className="px-4 py-3 border-b">
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <div className="p-3">
                      <CollectionFilterSidebar
                        preferUsed={preferUsed}
                        products={groupProducts}
                        filters={filters}
                        onChange={setFilters}
                      />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
            {sortedProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {sortedProducts.map((product) => (
                  <ProductCard key={product.node.id} product={product} preferUsed={preferUsed} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 border rounded-md bg-muted/30">
                <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">No matching products</h3>
                <p className="text-muted-foreground text-sm">Try adjusting or clearing your filters.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 border rounded-md bg-muted/30">
          <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <EmptyCategoryMessage />
        </div>
      )}

      {guide && (
        <section className="mt-10 border-t pt-8">
          <h2 className="text-xl font-bold">Common buying questions</h2>
          <div className="mt-4 grid md:grid-cols-2 gap-4">
            {guide.faqs.map((faq) => (
              <article key={faq.q} className="rounded-lg border bg-card p-5">
                <h3 className="font-semibold">{faq.q}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default CollectionPage;


/**
 * Unknown /products/<slug>: Shopify-generated links use /products/<product-handle>.
 * If the slug is a product handle, redirect to /product/<handle> keeping the query string;
 * otherwise show "Collection not found" (noindex).
 */
function ProductHandleFallback({ slug }: { slug: string }) {
  const location = useLocation();
  const { data: product, isLoading } = useShopifyProductByHandle(slug);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" aria-label="Loading" />
      </div>
    );
  }

  const productPath = legacyProductPath(location.pathname, product?.handle);
  if (productPath) {
    return <Navigate to={`${productPath}${location.search}${location.hash}`} replace />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 text-center">
      <Seo title="Collection not found — RobotMart" description="This collection does not exist." path={`/products/${slug}`} noindex />
      <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
      <h1 className="text-2xl font-bold mb-2">Collection not found</h1>
      <p className="text-muted-foreground text-sm mb-6">
        The collection "{slug}" does not exist.
      </p>
      <Link to="/products" className="text-primary hover:underline text-sm">
        ← Browse all products
      </Link>
    </div>
  );
}
