import { useShopifyCollection, useShopifyProducts, useShopifyProductByHandle } from "@/hooks/useShopifyProducts";
import { ProductCard } from "@/components/ProductCard";
import { useParams, Link, useSearchParams, Navigate, useLocation } from "@/lib/router-compat";
import { useState, useMemo } from "react";
import { BadgeCheck, Bot, ChevronRight, ClipboardCheck, Code2, GraduationCap, Recycle, SlidersHorizontal, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Seo } from "@/components/Seo";
import { CollectionFilterSidebar, EMPTY_FILTERS, FilterState, applyFilters } from "@/components/CollectionFilterSidebar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { COLLECTION_HANDLES, legacyProductPath } from "@/lib/seoRoutes";
import { PopularModelLinks } from "@/components/PopularModelLinks";
import { LISTING_LIMIT, selectListingVariant, withoutHiddenProducts } from "@/lib/condition";
import type { ShopifyProduct } from "@/lib/shopify";



// Handles backed by a Shopify search query (tag-based) instead of a Shopify Collection
export const TAG_COLLECTION_QUERIES: Record<string, string> = {
  "pre-owned": "tag:Condition_Used OR tag:Has_Used_Variant",
  "robot-accessories": "tag:Category_Accessories",
  "robotic-arms": "tag:Category_RoboticArm OR product_type:'Robotic Arm'",
};

const COLLECTION_GUIDES: Record<string, {
  eyebrow: string;
  title: string;
  description: string;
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
    title: "Robot accessories, dexterous hands, sensors, and development hardware",
    description:
      "Find manipulation hardware, sensors, end effectors, batteries, chargers, and development accessories for robotics labs and integration teams.",
    ctaLabel: "Contact us about accessories",
    highlights: [
      "Dexterous hands should be compared by DOF, drive type, interface, SDK, and robot compatibility",
      "Sensors and end effectors may require integration support and documentation review",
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
  "robotic-arms": {
    eyebrow: "Robotic arm sourcing",
    title: "Robotic arms for research, manipulation labs, and industrial pilots",
    description:
      "Source collaborative robotic arms, manipulators, and end-effector platforms for university research, machine-tending pilots, packaging cells, and embodied-AI workcells. RobotMart compares payload, reach, repeatability, SDK and ROS support, controller, and freight terms before purchase so your team can choose the right manipulator with confidence.",
    ctaLabel: "Contact us about robotic arms",
    highlights: [
      "Match payload, reach, and repeatability to your task before purchase",
      "Confirm SDK, ROS/ROS2, MoveIt, Python/C++, and digital-twin tooling for your stack",
      "Plan controller, mounting, safety, end-effector, and integration support up front",
    ],
    buyerCards: [
      {
        icon: GraduationCap,
        title: "Research and teaching",
        text: "Use cobots and manipulators for grasp learning, motion planning, imitation, and tactile or vision-guided manipulation studies.",
      },
      {
        icon: Code2,
        title: "Developer access",
        text: "Compare ROS/ROS2 drivers, real-time control, SDK examples, simulation models, and documentation for lab or integration use.",
      },
      {
        icon: BadgeCheck,
        title: "Industrial fit",
        text: "Validate duty cycle, IP rating, safety profile, controller, mounting, and integration requirements before deploying into a production cell.",
      },
    ],
    faqs: [
      {
        q: "How do I choose between a cobot and an industrial robotic arm?",
        a: "Cobots prioritize safety, easy programming, and human collaboration; industrial arms prioritize payload, speed, and reach. RobotMart can compare both against your payload, reach, cycle time, and safety needs before purchase.",
      },
      {
        q: "Do robotic arms support ROS, MoveIt, and Python?",
        a: "Most platforms we source ship with ROS/ROS2 drivers, MoveIt integration, and Python/C++ SDKs. Exact support varies by vendor and edition, so we confirm SDK, examples, and documentation before purchase.",
      },
      {
        q: "Can RobotMart bundle end-effectors and grippers with a robotic arm?",
        a: "Yes. We can discuss grippers, force-torque sensors, cameras, tool changers, and dexterous hands together with the arm, and confirm mechanical, electrical, and software compatibility before purchase.",
      },
    ],
  },
};

const COLLECTION_LABELS: Record<string, string> = {
  "humanoid-robots": "Humanoid Robots",
  "quadruped-robots": "Quadruped Robots",
  "robot-accessories": "Robot Accessories",
  "robotic-arms": "Robotic Arms",
  "toy-robots": "Toy Robots",
  "pre-owned": "Pre-Owned Inventory",
};

const ACCESSORY_FILTER_CATEGORIES = [
  { key: "all", label: "All" },
  { key: "battery", label: "Battery" },
  { key: "dexterous-hand", label: "Dexterous Hand" },
  { key: "foot", label: "Foot" },
  { key: "controller", label: "Controller" },
  { key: "joint", label: "Joint" },
  { key: "other", label: "Other" },
];

function getProductAccessoryCategory(product: { node: { tags: string[]; productType: string } }): string {
  const tags = product.node.tags;
  const productType = product.node.productType;
  const isBattery = tags.includes("Accessory_Battery");
  const isHand = productType === "Dexterous Hand" || tags.includes("Dexterous Hand") || tags.includes("Robot Hands");
  const isFoot = tags.includes("Accessory_Footwear");
  const isController = tags.includes("Accessory_Remote");
  const isJoint = tags.includes("Accessory_Manipulator") || tags.includes("Accessory_Gripper") || tags.includes("Accessory_Mount");
  if (isBattery) return "battery";
  if (isHand) return "dexterous-hand";
  if (isFoot) return "foot";
  if (isController) return "controller";
  if (isJoint) return "joint";
  return "other";
}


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
  const { data: products, isLoading } = useShopifyProducts(LISTING_LIMIT, q || undefined);
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Seo
        title={q ? `Search: ${q} — RobotMart` : "All Robotics Products — RobotMart"}
        description={
          q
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
          {q ? "Search results" : "Robotics catalog"}
        </p>
        <h1 className="mt-2 text-2xl md:text-4xl font-extrabold tracking-tight">
          {q ? `Results for "${q}"` : "All robotics products"}
        </h1>
        <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed max-w-3xl">
          {q
            ? "Showing products that match your search across the RobotMart catalog. Refine your query or browse a category below."
            : "Browse humanoid robots, quadruped robots, robot accessories, and developer hardware. Products with a listed price are available through Add to Cart and direct checkout on the product page."}
        </p>
      </section>

      <section className="mb-8 grid grid-cols-2 md:grid-cols-5 gap-3">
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
  const handle = slug || "";
  const isKnownCollection = COLLECTION_HANDLES.some((collectionHandle) => collectionHandle === handle);
  const tagQuery = TAG_COLLECTION_QUERIES[handle];
  const isTagCollection = !!tagQuery;
  const guide = COLLECTION_GUIDES[handle];

  const { data: shopifyCollection, isLoading: collectionLoading } = useShopifyCollection(
    isKnownCollection && !isTagCollection ? handle : undefined,
    LISTING_LIMIT,
  );
  const { data: tagProducts, isLoading: tagLoading } = useShopifyProducts(
    LISTING_LIMIT,
    isTagCollection ? tagQuery : undefined
  );

  const isLoading = isTagCollection ? tagLoading : collectionLoading;
  const TAG_COLLECTION_DESCRIPTIONS: Record<string, string> = {
    "pre-owned": "Tested pre-owned robotics inventory. Each unit is unique — view listed prices and purchase on the product page.",
    "robot-accessories": "Dexterous hands, sensors, batteries, mounts, and developer hardware for robotics labs and integrators.",
  };
  const preferUsed = handle === "pre-owned";
  const rawCollection = isTagCollection
    ? (tagProducts
        ? {
            title: COLLECTION_LABELS[handle],
            description: TAG_COLLECTION_DESCRIPTIONS[handle] || "",
            handle,
            products: tagProducts,
          }
        : null)
    : shopifyCollection;
  // Hidden listings never show; the pre-owned grid lists only genuine Used units.
  const collection = rawCollection
    ? {
        ...rawCollection,
        products: withoutHiddenProducts(rawCollection.products).filter(
          (p: ShopifyProduct) => !preferUsed || selectListingVariant(p.node, { preferUsed }).isUsed,
        ),
      }
    : null;

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(() => searchParams.get("category") || "all");
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState<string>(() => searchParams.get("sort") || "featured");

  const accessoryFiltered = useMemo(() => {
    if (handle !== "robot-accessories" || !collection?.products) {
      return collection?.products || [];
    }
    return collection.products.filter((product) => {
      const category = getProductAccessoryCategory(product);
      if (activeCategory === "all") return true;
      if (activeCategory === "other") return category === "other";
      return category === activeCategory;
    });
  }, [collection, activeCategory, handle]);

  const filteredProducts = useMemo(
    () => applyFilters(accessoryFiltered, filters, preferUsed),
    [accessoryFiltered, filters, preferUsed]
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
    setActiveCategory(key);
    const next = new URLSearchParams(searchParams);
    if (key === "all") {
      next.delete("category");
    } else {
      next.set("category", key);
    }
    setSearchParams(next);
  };

  const handleSortChange = (value: string) => {
    setSortBy(value);
    const next = new URLSearchParams(searchParams);
    if (value === "featured") next.delete("sort"); else next.set("sort", value);
    setSearchParams(next);
  };


  // No slug → show all products
  if (!slug) {
    return <AllProductsView />;
  }

  // Unknown slug → 404-like state
  if (!isKnownCollection) {
    return <ProductHandleFallback slug={slug} />;
  }


  const collectionTitle = collection?.title || guide?.title || handle.replace(/-/g, " ");
  const collectionDesc =
    guide?.description ||
    collection?.description ||
    `Browse ${collectionTitle} at RobotMart — robotics platforms for research, education, and enterprise.`;

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.robotmart.store/" },
      { "@type": "ListItem", position: 2, name: "Products", item: "https://www.robotmart.store/products" },
      { "@type": "ListItem", position: 3, name: collectionTitle, item: `https://www.robotmart.store/products/${handle}` },
    ],
  };
  const itemListLd = collection?.products?.length
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: collectionTitle,
        numberOfItems: collection.products.length,
        itemListElement: collection.products.slice(0, 20).map((p, i) => ({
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
        description={collectionDesc}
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
          {collection?.title || handle.replace(/-/g, " ")}
        </span>
      </nav>

      {/* Header */}
      {guide ? (
        <section className="mb-8 rounded-lg border bg-secondary/30 p-5 md:p-7">
          <div className="grid lg:grid-cols-[1fr_360px] gap-8">
            <div>
              <p className="text-sm font-semibold text-primary">{guide.eyebrow}</p>
              <h1 className="mt-2 text-2xl md:text-4xl font-extrabold tracking-tight">{guide.title}</h1>
              <p className="mt-4 text-sm md:text-base text-muted-foreground leading-relaxed max-w-3xl">
                {guide.description}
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
      ) : (
        <div className="mb-6">
          <h1 className="text-2xl font-bold">
            {collection?.title || handle.replace(/-/g, " ")}
          </h1>
          {collection?.description && (
            <p className="text-sm text-muted-foreground mt-1">{collection.description}</p>
          )}
        </div>
      )}

      {guide && (
        <section className="mb-8 grid md:grid-cols-3 gap-4">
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
      {handle === "robot-accessories" && collection && collection.products.length > 0 && (
        <section className="mb-6 flex flex-wrap gap-2">
          {ACCESSORY_FILTER_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.key;
            const count =
              cat.key === "all"
                ? collection.products.length
                : collection.products.filter((p) => getProductAccessoryCategory(p) === cat.key).length;
            return (
              <button
                key={cat.key}
                onClick={() => handleCategoryClick(cat.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground border-border hover:bg-secondary/50"
                }`}
              >
                {cat.label} {count > 0 && `(${count})`}
              </button>
            );
          })}
        </section>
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
      ) : collection && collection.products.length > 0 ? (
        <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-6">
          <div className="hidden lg:block">
            <CollectionFilterSidebar
              preferUsed={preferUsed}
              products={accessoryFiltered}
              filters={filters}
              onChange={setFilters}
            />
          </div>
          <div>
            <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{sortedProducts.length}</span> of {accessoryFiltered.length} products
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
                        products={accessoryFiltered}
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
};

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
