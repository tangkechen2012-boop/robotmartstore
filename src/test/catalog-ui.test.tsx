import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { Categories } from "@/components/home/HomeIntro";
import { COLLECTION_HANDLES, COLLECTION_LABELS } from "@/lib/seoRoutes";
import { COLLECTION_DESCRIPTIONS, TAG_COLLECTION_QUERIES } from "@/lib/catalogCollections";
import { LISTING_LIMIT } from "@/lib/condition";
import type { ShopifyProduct } from "@/lib/shopify";
import BrandsPage from "@/pages/BrandsPage";
import CollectionPage from "@/pages/CollectionPage";
import { useShopifyProducts } from "@/hooks/useShopifyProducts";

const page = vi.hoisted(() => ({ slug: "", search: "", products: [] as ShopifyProduct[] }));

vi.mock("@/lib/router-compat", () => ({
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
  useParams: () => ({ slug: page.slug }),
  useSearchParams: () => [new URLSearchParams(page.search), vi.fn()],
  useNavigate: () => vi.fn(),
}));
vi.mock("@/hooks/useShopifyProducts", () => ({
  useShopifyProducts: vi.fn(() => ({ data: page.products, isLoading: false })),
}));
vi.mock("@/components/CartDrawer", () => ({ CartDrawer: () => null }));
vi.mock("@/components/SearchBar", () => ({ SearchBar: () => null }));

const item = (handle: string, vendor: string, tags: string[] = []): ShopifyProduct => ({
  node: {
    id: handle, handle, title: handle, productType: "Accessory", vendor, tags, description: "",
    options: [], images: { edges: [] }, variants: { edges: [] },
    priceRange: { minVariantPrice: { amount: "0", currencyCode: "USD" } },
  },
});

function checkSections(root: HTMLElement) {
  const group = within(root);
  const types = group.getByText("Robots").parentElement!;
  const shop = group.getByText("Shop By").parentElement!;
  expect(within(types).getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")])).toEqual(
    COLLECTION_HANDLES.filter((h) => h !== "pre-owned").map((h) => [COLLECTION_LABELS[h], `/products/${h}`]),
  );
  expect(within(shop).getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
    ["All Products", "/products"], ["By Brand", "/brands"], ["Pre-Owned Inventory", "/products/pre-owned"],
  ]);
}

function markup() {
  return new DOMParser().parseFromString(renderToStaticMarkup(<CollectionPage />), "text/html");
}

describe("Products navigation", () => {
  it("shows the same groups on hover and inside the mobile sheet", () => {
    render(<Header />);
    fireEvent.mouseEnter(screen.getByRole("link", { name: "Products" }));
    checkSections(screen.getByRole("banner"));
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const mobile = screen.getByRole("dialog");
    fireEvent.click(within(mobile).getByRole("button", { name: "Products" }));
    checkSections(mobile);
  });

  it("links all catalog cards directly to the current collections", () => {
    page.slug = "";
    page.search = "";
    page.products = [];
    const links = markup().querySelectorAll('section a[href^="/products/"]');
    expect(Array.from(links, (a) => [a.querySelector("p")?.textContent, a.getAttribute("href")])).toEqual(
      COLLECTION_HANDLES.map((h) => [COLLECTION_LABELS[h], `/products/${h}`]),
    );
  });

  it("keeps the original homepage gripper image and links directly to arms and hands", () => {
    const gripper = item("unitree-g1-dexterous-gripper-end-effector", "Unitree");
    gripper.node.images.edges.push({ node: { url: "https://cdn.shopify.com/unitree-g1-gripper.jpg", altText: null } });
    render(<Categories products={[gripper]} />);
    expect(screen.getByRole("link", { name: "Arms & hands" })).toHaveAttribute("href", "/products/robotic-arms-and-hands");
    const accessories = screen.getByRole("link", { name: "Accessories" });
    expect(accessories).toHaveAttribute("href", "/products/robot-accessories");
    expect(accessories.querySelector("img")?.src).toContain("unitree-g1-gripper.jpg");
  });
});

// Pin the actual server-rendered values, including Seo's existing truncation.
const headlines = {
  "humanoid-robots": "Humanoid robots for education, research, and enterprise pilots",
  "quadruped-robots": "Quadruped robots for research, inspection, and field development",
  "robot-accessories": "Robot Accessories & Parts",
  "pre-owned": "Pre-Owned & tested robots — inspected inventory",
  "robotic-arms-and-hands": "Robotic arms, dexterous hands, and grippers",
  "consumer-robots": "Consumer robots for companionship and photography",
  "robot-ai-brains": "Robot AI brains for perception, planning and embodied AI",
};
const descriptions = {
  "humanoid-robots": "Compare humanoid platforms for embodied AI, manipulation, locomotion, HRI, and robotics lab programs. Priced products list their price and can be purchased o…",
  "quadruped-robots": "Source quadruped platforms for education, mobility research, inspection pilots, sensor integration, and autonomous navigation projects.",
  "robot-accessories": "Find manipulation hardware, sensors, end effectors, batteries, chargers, and development accessories for robotics labs and integration teams.",
  "pre-owned": "Source tested pre-owned humanoid and quadruped robots for education, research, and pilot deployments. Each used unit is unique. View its listed price, condit…",
  "robotic-arms-and-hands": COLLECTION_DESCRIPTIONS["robotic-arms-and-hands"],
  "consumer-robots": COLLECTION_DESCRIPTIONS["consumer-robots"],
  "robot-ai-brains":
    "Shop robot AI brains: AI compute modules and embodied AI controllers such as Seeed Studio reComputer Robotics, NVIDIA Jetson AGX Thor and D-Robotics RDK S100…",
};

describe("catalog server markup", () => {
  it.each(COLLECTION_HANDLES)("keeps the guide, metadata and matching FAQPage for %s even with no products", (slug) => {
    page.slug = slug;
    page.search = "";
    page.products = [];
    vi.mocked(useShopifyProducts).mockClear();
    const doc = markup();
    expect(useShopifyProducts).toHaveBeenCalledExactlyOnceWith(LISTING_LIMIT, TAG_COLLECTION_QUERIES[slug]);
    expect(doc.querySelectorAll("title")).toHaveLength(1);
    const pageTitle = slug === "robot-accessories" ? "Robot Accessories" : COLLECTION_LABELS[slug];
    expect(doc.title).toBe(`${pageTitle} — RobotMart`);
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(doc.querySelector("h1")?.textContent).toBe(headlines[slug]);
    expect(doc.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(descriptions[slug]);
    expect(doc.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(`https://www.robotmart.store/products/${slug}`);

    const guide = doc.querySelector("h1")!.closest("section")!;
    expect(guide.querySelector("h2")?.textContent).toBe("Buying notes");
    expect(guide.querySelectorAll("li")).toHaveLength(3);
    expect(guide.querySelector('a[href="/contact"]')).toBeTruthy();
    expect(guide.querySelector('a[href="/procurement"]')).toBeTruthy();
    expect(guide.nextElementSibling?.querySelectorAll("article")).toHaveLength(slug === "consumer-robots" ? 2 : 3);
    if (slug === "robot-accessories") {
      expect(guide.querySelector('a[href="/products/robotic-arms-and-hands"]')?.textContent).toBe("Robotic Arms & Hands");
    }
    expect(doc.querySelectorAll('[aria-labelledby="popular-unitree-models"] a')).toHaveLength(slug === "pre-owned" ? 4 : 0);
    const faq = Array.from(doc.querySelectorAll("h2")).find((h) => h.textContent === "Common buying questions")!;
    const questions = faq.closest("section")!.querySelectorAll("article");
    expect(questions).toHaveLength(slug === "consumer-robots" ? 1 : slug === "humanoid-robots" ? 3 : 2);
    const structured = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'), (s) => JSON.parse(s.textContent!));
    expect(structured.filter((data) => data["@type"] === "FAQPage")).toEqual([{
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: Array.from(questions, (entry) => ({
        "@type": "Question",
        name: entry.querySelector("h3")?.textContent,
        acceptedAnswer: { "@type": "Answer", text: entry.querySelector("p")?.textContent },
      })),
    }]);
      if (
        slug === "robotic-arms-and-hands" ||
        slug === "consumer-robots" ||
        slug === "robot-ai-brains"
      ) {
      expect(doc.body.textContent).not.toMatch(/warrant|quote|inquir|authorized reseller|tariff|dut(y|ies)|made.to.order/i);
    }
  });

  it("hides the single subcategory but keeps the original Category sidebar", () => {
    page.slug = "robot-accessories";
    page.search = "category=unknown";
    page.products = [item("battery", "Unitree", ["Category_Accessories", "Accessory_Battery"])];
    const doc = markup();
    expect(doc.querySelector('[aria-label="Filter by subcategory"]')).toBeNull();
    expect(doc.querySelector("aside")?.textContent).toContain("Category");
    expect(doc.querySelector('a[href="/product/battery"]')).toBeTruthy();
  });

  it("renders only nonempty groups and the filtered product links before hydration", () => {
    page.slug = "robotic-arms-and-hands";
    page.search = "category=grippers";
    page.products = [
      item("arm", "Unitree", ["Category_RoboticArm"]),
      item("gripper", "Unitree", ["Accessory_Gripper"]),
      item("battery", "Unitree", ["Accessory_Battery"]),
    ];
    const html = renderToStaticMarkup(<CollectionPage />);
    expect(html).toContain("Robotic arms (1)");
    expect(html).toContain("Grippers (1)");
    expect(html).not.toContain("Dexterous hands (0)");
    expect(html).toContain('href="/product/gripper"');
    expect(html).not.toContain('href="/product/arm"');
    expect(html).not.toContain('href="/product/battery"');
  });

  it("matches the brand directory count even when one name contains another", () => {
    page.slug = "";
    page.search = "brand=Unitree";
    page.products = [item("part", "Unitree"), item("robot", "Unitree Robotics")];
    const directory = renderToStaticMarkup(<BrandsPage />);
    expect(directory).toContain('href="/products?brand=Unitree"');
    expect(directory).toContain('href="/products?brand=Unitree+Robotics"');
    const html = renderToStaticMarkup(<CollectionPage />);
    expect(html).toContain('href="/product/part"');
    expect(html).not.toContain('href="/product/robot"');
  });
});
