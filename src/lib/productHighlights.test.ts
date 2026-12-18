import { describe, expect, it } from "vitest";
import { extractProductHighlights } from "./productHighlights";

const list = (...items: string[]) =>
  "<ul>" + items.map((item) => "<li>" + item + "</li>").join("") + "</ul>";

describe("extractProductHighlights", () => {
  it("keeps opening features in order, without padding from lower-priority sources", () => {
    const html = `
      <p>A small computer. Made for robots.</p>
      <UL class="features">
        <li><strong>Compute.</strong> Up to <em>67 TOPS</em>.</li>
        <li><p><strong>Ports.</strong> Two Ethernet ports.</p></li>
        <li>Starts with Linux installed.</li>
        <li>Starts with   Linux installed.</li>
      </UL>
      <h2>Technical specifications</h2>
      <table><tr><td>Weight</td><td>2 kg</td></tr><tr><td>Height</td><td>50 cm</td></tr></table>
    `;
    expect(extractProductHighlights(html)).toEqual([
      { lead: "Compute.", text: "Up to 67 TOPS." },
      { lead: "Ports.", text: "Two Ethernet ports." },
      { text: "Starts with Linux installed." },
    ]);
  });

  it("caps the result at five and honors smaller limits without showing a singleton", () => {
    const html = list("One", "Two", "Three", "Four", "Five", "Six");
    expect(extractProductHighlights(html, { max: 7 })).toHaveLength(5);
    expect(extractProductHighlights(html, { max: 2 })).toEqual([
      { text: "One" },
      { text: "Two" },
    ]);
    expect(extractProductHighlights(html, { max: 1 })).toEqual([]);
  });

  it("keeps only top-level features, even around a nested list", () => {
    const html = list(
      "Upper camera.",
      "Contents" + list("<p>A cable.</p>", "<p>A screw.</p>"),
      "Lower camera.",
    );
    expect(extractProductHighlights(html)).toEqual([
      { text: "Upper camera." },
      { text: "Lower camera." },
    ]);
  });

  it.each([
    "What's in the box",
    "What’s in the box",
    "Resources",
    "Applications",
    "Target Industries",
    "Integration checklist",
    "Questions to check before installation",
  ])("ignores lists and nested paragraphs under %s", (heading) => {
    const html =
      "<h2>" +
      heading +
      "</h2>" +
      list(
        "<p><strong>Hardware.</strong> Four screws.</p>",
        "<p><strong>Power.</strong> Charger included.</p>",
        '<a href="/manual">Manual</a>',
      );
    expect(extractProductHighlights(html)).toEqual([]);
  });

  it("uses only tables under a specification heading if just one feature survives", () => {
    const html =
      list("Single feature.", "How fast is it?") +
      `
      <h2>Configuration</h2>
      <table><tr><td>Version</td><td>Unrelated</td></tr></table>
      <h2>Official <em>family SPECIFICATIONS</em></h2>
      <p>Measurements vary with configuration.</p>
      <table class="specs">
        <thead><tr><th>Parameter</th><th>Series</th></tr></thead>
        <tbody>
          <tr><td>Specification</td><td>Value</td></tr>
          <tr><th>Parameter</th><th>Series</th></tr>
          <tr><th scope="row">Total degrees of freedom</th><td>26–40</td></tr>
          <tr><td>Empty</td><td>&nbsp;</td></tr>
          <tr><td>Weight</td><td><b>19.5</b> kg</td></tr>
          <tr><td>Weight</td><td>19.5 kg</td></tr>
          <tr><td>Documents</td><td><a href="/spec">Spec sheet</a></td></tr>
        </tbody>
      </table>
      <h3>Configurations</h3>
      <table><tr><th>Do not use</th><td>12 cm</td></tr></table>
    `;
    expect(extractProductHighlights(html)).toEqual([
      { label: "Total degrees of freedom", text: "26–40" },
      { label: "Weight", text: "19.5 kg" },
    ]);
  });

  it("prefers concrete rows in their original order", () => {
    const html = `
      <h3>Technical Specification</h3><table>
        <tr><th>Charger</th><td>Yes</td></tr>
        <tr><th>Speed</th><td>2 m/s</td></tr>
        <tr><th>OTA</th><td>yes</td></tr>
        <tr><td>Weight</td><td>3 kg</td></tr>
      </table>
    `;
    expect(extractProductHighlights(html, { max: 2 })).toEqual([
      { label: "Speed", text: "2 m/s" },
      { label: "Weight", text: "3 kg" },
    ]);
  });

  it("takes only intro sentences, preserving decimals, abbreviations and punctuation", () => {
    const html = `
      <h2>Movement</h2>
      <p>Top speed is 3.5 m/s. It navigates indoors, e.g. in labs.</p>
      <p>Works with U.S. power outlets. What is included?</p>
      <h2>Technical specifications</h2>
      <table><tr><td>Weight</td><td>3 kg</td></tr></table>
      <h2>Frequently asked questions</h2>
      <h3>Can it fly?</h3><p>Only a FAQ answer. Another answer.</p>
    `;
    expect(extractProductHighlights(html)).toEqual([
      { text: "Top speed is 3.5 m/s." },
      { text: "It navigates indoors, e.g. in labs." },
      { text: "Works with U.S. power outlets." },
    ]);
  });

  it("never harvests facts from non-specification tables or FAQ answers", () => {
    const html = `
      <h2>Manufacturer reference</h2>
      <table><tr><td>Weight</td><td>9 kg</td></tr><tr><td>Height</td><td>45 cm</td></tr></table>
      <h2>FAQs</h2><p>Five colors. Three sizes.</p>
    `;
    expect(extractProductHighlights(html)).toEqual([]);
    expect(
      extractProductHighlights(
        "<p>One fact.</p><h2>FAQ</h2><p>Two more. Even more.</p>",
      ),
    ).toEqual([]);
  });

  it("distinguishes names and titles from units at sentence boundaries", () => {
    const html =
      "<p>Designed by Dr. A. Lee. Input is 12 V. Response takes 5 ms.</p>";
    expect(extractProductHighlights(html)).toEqual([
      { text: "Designed by Dr. A. Lee." },
      { text: "Input is 12 V." },
      { text: "Response takes 5 ms." },
    ]);
  });

  it("ignores linked sentences and invisible content without losing surrounding facts", () => {
    const html = `
      <!-- <p>Commented out. Still hidden.</p> -->
      <script><p>Not a feature. Neither is this.</p></script>
      <p>Two cameras. <a href="/manual">See manual</a>. Supports <a href="/sdk">Python</a>.</p>
      <p><a href="/tools">Development tools. Software updates.</a></p>
    `;
    expect(extractProductHighlights(html)).toEqual([
      { text: "Two cameras." },
      { text: "Supports Python." },
    ]);
  });

  it("decodes entities once, collapses whitespace and strips markup", () => {
    const html = list(
      "<strong>R&amp;D.</strong>  &lt;5&nbsp;kg<br>&gt;2 m   &#39;folded&#39;.",
      "&quot;View&quot; &#215; &#xB0; &#x1F916; &amp;lt;",
    );
    expect(extractProductHighlights(html)).toEqual([
      { lead: "R&D.", text: "<5 kg >2 m 'folded'." },
      { text: '"View" × ° 🤖 &lt;' },
    ]);
  });

  it("discards questions, link-only entries, purchasing copy, and delivery notices", () => {
    const html = list(
      "Choose New or Used to see the price for that condition.",
      "Review your selection in the cart and pay at checkout.",
      "Shipping is confirmed at checkout.",
      "Each unit is re-inspected before shipping. Estimated arrival is about 30 days.",
      "Estimated arrival is about 30 days.",
      "Ships within ten days.",
      "Contact our sales team.",
      "In stock",
      "Contact us for more information.",
      "Contact RobotMart with your device model.",
      "Available for $9,000.",
      "Which parts fit?",
      '<strong><a href="/manual">Read the manual</a></strong>',
      "https://example.invalid/docs",
      "Sensors detect changes in contact force.",
      "It uses contact information.",
    );
    expect(extractProductHighlights(html)).toEqual([
      { text: "Sensors detect changes in contact force." },
      { text: "It uses contact information." },
    ]);
  });

  it("applies copy guardrails before trimming and across leads, table cells and sentences", () => {
    const forbidden = [
      "Warranty",
      "Guarantee",
      "GUARANTEED",
      "duty",
      "Duties",
      "tariff",
      "customs",
      "clearance",
      "request a quote",
      "Request for quote",
      "RFQ",
      "made to order",
      "special order",
      "custom-built",
      "authorized",
      "reseller",
      "Direct checkout availability:",
    ];
    const features = list(
      ...forbidden.map(
        (phrase) => "<strong>" + phrase + "</strong> Available.",
      ),
      "Fully equipped. " + "Fast ".repeat(50) + "warranty.",
      "RobotMart is an authorized, non-exclusive Unitree reseller.",
      "Made&nbsp;to&#32;order.",
      "Two sensors.",
      "One controller.",
    );
    expect(extractProductHighlights(features)).toEqual([
      { text: "Two sensors." },
      { text: "One controller." },
    ]);
    const html = `
      <p><strong>Direct checkout availability:</strong> Ready. Order now.</p>
      <p>Customs handled. Guaranteed speed. The arm rotates. It lifts 6 kg.</p>
      <h2>Specifications</h2><table>
        <tr><td>Ground clearance</td><td>2 cm</td></tr>
        <tr><td>Availability</td><td>Special order</td></tr>
        <tr><td>Speed</td><td>3 m/s</td></tr>
      </table>
    `;
    expect(extractProductHighlights(html)).toEqual([
      { text: "The arm rotates." },
      { text: "It lifts 6 kg." },
    ]);
  });

  it("trims to a complete sentence or whole word, without adding text", () => {
    const first = "Top speed is 3.5 m/s. It folds.";
    const long = "Industrial robotics ".repeat(20).trim();
    const [cut, word] = extractProductHighlights(
      list("<strong>Speed.</strong> " + first + " " + long, long),
    );
    expect(cut).toEqual({ lead: "Speed.", text: first });
    expect(word?.text.length).toBeLessThanOrEqual(220);
    expect(word?.text.length).toBeGreaterThan(190);
    expect(long.startsWith(word?.text + " ")).toBe(true);
  });

  it("returns nothing without two distinct usable bullets", () => {
    for (const html of [
      undefined,
      null,
      "",
      "  ",
      "<p>One fact.</p>",
      list("Compact.", "compact.", "In stock"),
      "<p>Check the model. Confirm the revision.</p>",
    ]) {
      expect(extractProductHighlights(html)).toEqual([]);
    }
  });
});