import { useMemo } from "react";
import {
  extractProductHighlights,
  highlightPrefix,
} from "@/lib/productHighlights";

export function ProductHighlights({
  descriptionHtml,
}: {
  descriptionHtml: string | null | undefined;
}) {
  const highlights = useMemo(
    () => extractProductHighlights(descriptionHtml),
    [descriptionHtml],
  );
  if (!highlights.length) return null;

  return (
    <section
      data-testid="pdp-key-highlights"
      className="mt-5 border-t pt-4 md:mt-6 md:pt-5"
    >
      <h2 className="mb-3 text-base font-semibold text-foreground">
        Key Highlights
      </h2>
      <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-primary md:space-y-2.5">
        {highlights.map((item) => {
          const prefix = highlightPrefix(item);
          return (
            <li key={prefix + " " + item.text} className="wrap-anywhere">
              {prefix && (
                <span className="font-semibold text-foreground">{prefix}</span>
              )}
              {prefix && " "}
              {item.text}
            </li>
          );
        })}
      </ul>
    </section>
  );
}