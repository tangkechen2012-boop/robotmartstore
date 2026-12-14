import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { productContactPath, SHIPPING_NOTE } from "@/lib/company";
import * as sales from "@/lib/salesStrategy";
import { BUYING_GUIDES } from "@/content/buyingGuides";

const read = (p: string) => readFileSync(p, "utf8");

describe("product contact links", () => {
  it("carry only the product name, never quote or pre-order terms", () => {
    const path = productContactPath("Unitree H1");
    expect(path).toBe("/contact?product=Unitree+H1");
    expect(path).not.toMatch(/quote|preorder|type=/i);
  });
  it("fall back to the plain contact page without a title", () => {
    expect(productContactPath("")).toBe("/contact");
  });
  it("the quote link builder no longer exists", () => {
    expect("buildQuotePath" in sales).toBe(false);
  });
});

describe("retired quote page", () => {
  it("redirects /request-quote to /products with a 302 that replaces history", () => {
    const src = read("src/routes/request-quote.tsx");
    expect(src).toMatch(/redirect\(\{\s*href:\s*"\/products",\s*statusCode:\s*302,\s*replace:\s*true/);
  });
  it("is not in the sitemap generator", () => {
    expect(read("scripts/generate-sitemap.ts")).not.toContain("/request-quote");
  });
});

describe("policy aliases", () => {
  it("/terms and /privacy use their /policies canonical paths", () => {
    expect(read("src/routes/terms.tsx")).toContain('path="/policies/terms-of-service"');
    expect(read("src/routes/privacy.tsx")).toContain('path="/policies/privacy-policy"');
  });
});

describe("delivery wording", () => {
  it("uses the approved shipping sentence", () => {
    expect(SHIPPING_NOTE).toBe("Each unit is re-inspected before shipping. Estimated arrival is about 30 days.");
  });
  it("collection copy has no DDP delivery phrases", () => {
    expect(read("src/pages/CollectionPage.tsx")).not.toMatch(/DDP/);
  });
});

describe("buying guides", () => {
  it("contain no warranty statements or USD price ranges", () => {
    const text = JSON.stringify(BUYING_GUIDES);
    expect(text).not.toMatch(/warrant/i);
    expect(text).not.toMatch(/USD\s?\d/);
  });
});

describe("About page copy", () => {
  it("has no placeholder testimonial note and no brand missing from the catalog", async () => {
    const { readFileSync } = await import("fs");
    const src = readFileSync("src/pages/AboutPage.tsx", "utf8");
    expect(src).not.toMatch(/testimonial/i);
    expect(src).not.toContain("Noetix");
  });
});
