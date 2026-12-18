import { render, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProductHighlights } from "./ProductHighlights";

describe("ProductHighlights", () => {
  it("renders identical plain-text features on the server and client", () => {
    const description =
      "<ul><li><strong>Ports.</strong> USB &amp; Ethernet.</li><li>&lt;img src=x&gt; <em>is text.</em></li></ul>";
    const section = <ProductHighlights descriptionHtml={description} />;
    const html = renderToStaticMarkup(section);
    const { container, getByTestId } = render(section);
    expect(container.innerHTML).toBe(html);
    const highlights = getByTestId("pdp-key-highlights");
    expect(
      within(highlights).getByRole("heading", { level: 2 }),
    ).toHaveTextContent("Key Highlights");
    expect(
      within(highlights)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["Ports. USB & Ethernet.", "<img src=x> is text."]);
    expect(within(highlights).getByText("Ports.")).toHaveClass(
      "font-semibold",
      "text-foreground",
    );
    expect(highlights.querySelector("img, em, a")).toBeNull();
  });

  it("formats specification labels and disappears completely for a sparse product", () => {
    const html = `
      <h2>Specifications</h2>
      <table><tr><th>Reach</th><td>740 mm</td></tr><tr><td>Axes:</td><td>6</td></tr></table>
    `;
    const { getAllByRole, rerender, container } = render(
      <ProductHighlights descriptionHtml={html} />,
    );
    expect(getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Reach: 740 mm",
      "Axes: 6",
    ]);
    rerender(<ProductHighlights descriptionHtml="<p>A single sentence.</p>" />);
    expect(container).toBeEmptyDOMElement();
    expect(
      renderToStaticMarkup(<ProductHighlights descriptionHtml={null} />),
    ).toBe("");
  });
});