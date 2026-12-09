import { describe, expect, it } from "vitest";
import { extractFaqs } from "@/lib/faqFromHtml";

describe("extractFaqs", () => {
  it("extracts three consecutive question and answer pairs", () => {
    const html = `
      <h2>Frequently asked questions</h2>
      <h3>What is included?</h3><p>The robot and charger.</p>
      <h3>Does it have an SDK?</h3><p>Yes, an SDK is available.</p>
      <h3>Where can it be used?</h3><p>Indoors and outdoors.</p>
      <h2>Specifications</h2>
      <h3>Ignored</h3><p>Outside the FAQ section.</p>
    `;

    expect(extractFaqs(html)).toEqual([
      { question: "What is included?", answer: "The robot and charger." },
      { question: "Does it have an SDK?", answer: "Yes, an SDK is available." },
      { question: "Where can it be used?", answer: "Indoors and outdoors." },
    ]);
  });

  it("returns an empty array when there is no FAQ section", () => {
    expect(extractFaqs("<h2>Features</h2><h3>Mobility</h3><p>All-terrain movement.</p>")).toEqual([]);
  });

  it("strips tags, decodes basic entities, and collapses whitespace", () => {
    const html = `
      <h2 class="heading">FREQUENTLY ASKED QUESTIONS</h2>
      <h3>What does the kit include?</h3>
      <p>A robot, charger &amp; controller.<br> Weight &lt; 50 kg &gt; 40 kg &quot;standard&quot; &#39;kit&#39;&nbsp; included.</p>
    `;

    expect(extractFaqs(html)).toEqual([
      {
        question: "What does the kit include?",
        answer: 'A robot, charger & controller. Weight < 50 kg > 40 kg "standard" \'kit\' included.',
      },
    ]);
  });

  it("skips empty pairs and stops at non-consecutive content", () => {
    const html = `
      <h2>Frequently asked questions</h2>
      <h3></h3><p>Empty question.</p>
      <h3>Included?</h3><p>Yes.</p>
      <div>Separate content</div>
      <h3>Not consecutive</h3><p>Not extracted.</p>
    `;

    expect(extractFaqs(html)).toEqual([{ question: "Included?", answer: "Yes." }]);
  });
});
