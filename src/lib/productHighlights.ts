import { sanitizeProductHtml } from "./sanitizeHtml";

export interface ProductHighlight {
  lead?: string;
  /** Keep both table cells verbatim. The UI supplies the colon. */
  label?: string;
  text: string;
}

const MAX_LENGTH = 220;
const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  rsquo: "’",
  times: "×",
  deg: "°",
};

function plainText(html: string): string {
  return html
    .replace(/<\/?(?:br|p|div)\b[^>]*>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#[0-9]+|#x[\da-f]+|[a-z]+);/gi, (entity, name: string) => {
      if (!name.startsWith("#")) {
        const decoded = entities[name.toLowerCase()];
        return typeof decoded === "string" ? decoded : entity;
      }
      const code = Number(name.slice(1).replace(/^x/i, "0x"));
      return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
        ? String.fromCodePoint(code)
        : entity;
    })
    .replace(/\s+/g, " ")
    .trim();
}

const links = /<a\b[^>]*>[\s\S]*?<\/a>/gi;

function isLinkOnly(html: string): boolean {
  const unlinked = html.replace(links, "");
  return unlinked !== html && !/[\p{L}\p{N}]/u.test(plainText(unlinked));
}

// The existing sanitizer normalizes tag names and removes scripts and comments.
// Track only the blocks we need, skipping nested lists, table cells, etc. until
// their parent is selected. This also keeps their paragraphs out of the intro.
function* blocks(html: string) {
  const tags = /<(\/?)(h[1-6]|p|ul|ol|li|table|thead|tr|td|th)\b[^>]*>/g;
  let depth = 0;
  let start = 0;
  for (const match of html.matchAll(tags)) {
    if (!match[1]) {
      if (depth === 0) start = match.index + match[0].length;
      depth++;
    } else if (depth > 0) {
      depth--;
      if (depth === 0) {
        yield { tag: match[2]!, body: html.slice(start, match.index) };
      }
    }
  }
}

const restrictedCopy =
  /warrant(?:y|ies)|guarantee|dut(?:y|ies)|tariff|customs|clearance|request (?:for )?(?:a )?quote|rfq|made to order|special order|custom built|authori[sz]ed|reseller/i;
const salesCopy =
  /\b(?:checkout|cart|price[ds]?|pricing|usd|dollars|in stock|out of stock|sold out|choose new or used|contact (?:us|robotmart|our|sales|support|for)|get in touch|reach out|call us|email us)\b|[$€£¥]/i;
const shipping =
  /\b(?:shipping|shipments?|ships? (?:in|within|by|from|on)|shipped|delivery|delivered|(?:estimated|expected) arrival|arrives? (?:by|in|within))\b/i;
const abbreviation =
  /\b(?:(?:[a-z]\.){2,}|(?:approx|vs|dr|mr|mrs|fig|no|inc|etc)\.)$/i;

// Split only at punctuation followed by whitespace. Keep decimals, initials
// and abbreviations together without depending on the browser's ICU version.
function sentences(text: string): string[] {
  const parts: string[] = [];
  let start = 0;
  for (const match of text.matchAll(/[.!?]["'”’)]* /g)) {
    const end = match.index + match[0].length;
    const part = text.slice(start, end - 1);
    if (
      abbreviation.test(part) ||
      /(?:^|[A-Za-z]\.? )(?:[A-Z]|Ms)\.$/.test(part)
    )
      continue;
    parts.push(part);
    start = end;
  }
  return [...parts, text.slice(start)];
}

function shorten(text: string, limit: number): string {
  if (text.length <= limit) return text;
  let end = 0;
  for (const part of sentences(text)) {
    const next = end + (end ? 1 : 0) + part.length;
    if (next > limit) break;
    end = next;
  }
  return text.slice(0, end || Math.max(0, text.lastIndexOf(" ", limit)));
}

export function highlightPrefix({ label, lead }: ProductHighlight): string {
  if (label) return label.endsWith(":") ? label : label + ":";
  return lead ?? "";
}

function select(items: ProductHighlight[], max: number): ProductHighlight[] {
  const seen = new Set<string>();
  const usable: ProductHighlight[] = [];
  for (const item of items) {
    const prefix = highlightPrefix(item);
    // Check the entire candidate, including any text that would be trimmed.
    const full = [item.lead ?? item.label, item.text]
      .join(" ")
      .replace(/[\s‐‑–—-]+/g, " ");
    if (
      restrictedCopy.test(full) ||
      salesCopy.test(full) ||
      shipping.test(full) ||
      /[?？]/.test(full)
    )
      continue;
    if (/^(?:https?:\/\/|www\.|mailto:)\S+$/i.test(item.text)) continue;

    const text = shorten(
      item.text,
      MAX_LENGTH - (prefix ? prefix.length + 1 : 0),
    );
    const key = (prefix ? prefix + " " + text : text).toLowerCase();
    if (!text || seen.has(key)) continue;
    seen.add(key);
    usable.push({ ...item, text });
  }

  if (usable.length < 2) return [];
  let surplus = usable.length - max;
  return usable
    .filter(({ label, text }) => {
      if (
        surplus > 0 &&
        label &&
        (/^charger$/i.test(label) || /^(?:yes|no)$/i.test(text))
      ) {
        surplus--;
        return false;
      }
      return true;
    })
    .slice(0, max);
}

function features(list: string): ProductHighlight[] {
  const items: ProductHighlight[] = [];
  for (const { tag, body } of blocks(list)) {
    if (tag !== "li" || isLinkOnly(body) || /<(?:ul|ol|table)\b/i.test(body))
      continue;
    const bold =
      /^\s*(?:<p\b[^>]*>\s*)?<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/i.exec(body);
    const lead = plainText(bold?.[2] ?? "");
    const text = plainText(body.slice(bold?.[0].length ?? 0));
    items.push(lead && text ? { lead, text } : { text: text || lead });
  }
  return items;
}

function specifications(table: string): ProductHighlight[] {
  const items: ProductHighlight[] = [];
  for (const { tag, body } of blocks(table)) {
    if (tag !== "tr") continue;
    const cells = [...blocks(body)].filter(
      ({ tag }) => tag === "th" || tag === "td",
    );
    if (cells.length !== 2 || cells.every(({ tag }) => tag === "th")) continue;
    if (cells.some((cell) => isLinkOnly(cell.body))) continue;
    const [label, text] = cells.map((cell) => plainText(cell.body));
    if (!label || !text || /^(?:specifications?|value|details)$/i.test(label))
      continue;
    if (/^(?:value|details|[-–—]|n\/a)$/i.test(text)) continue;
    items.push({ label, text });
  }
  return items;
}

const nonIntro =
  /specification|in the box|resources|applications|target industries|checklist|questions to check|buying|purchasing|before ordering|availability|delivery/i;
const purchasingAdvice =
  /^(?:check|confirm|compare|review|before ordering|when choosing|robotmart lists this product)\b|\bbefore (?:ordering|purchasing|placing an order)|\b(?:comparison page|another edition)\b/i;

function introSentences(html: string): ProductHighlight[] {
  const text = plainText(html);
  if (/^direct checkout availability:/i.test(text) || isLinkOnly(html))
    return [];
  const anchors = Array.from(html.matchAll(links), (match) =>
    plainText(match[0]),
  );
  return sentences(text)
    .filter(
      (line) =>
        !purchasingAdvice.test(line) &&
        !anchors.some((link) => link.includes(line.replace(/[.!]$/, ""))),
    )
    .map((line) => ({ text: line }));
}

/** Use the first source with at least two distinct, publishable highlights. */
export function extractProductHighlights(
  descriptionHtml: string | null | undefined,
  opts?: { max?: number },
): ProductHighlight[] {
  const max = Math.min(5, Math.floor(opts?.max ?? 5));
  if (!descriptionHtml || !(max >= 2)) return [];

  const lists: string[] = [];
  const tables: string[] = [];
  const paragraphs: string[] = [];
  let heading: string | undefined;
  let intro = true;

  for (const { tag, body } of blocks(sanitizeProductHtml(descriptionHtml))) {
    if (tag.startsWith("h")) {
      const title = plainText(body);
      if (/frequently asked questions|\bfaqs?\b/i.test(title)) break;
      intro = intro && heading === undefined && !nonIntro.test(title);
      heading = title;
    } else if (tag === "ul" && heading === undefined) {
      lists.push(body);
    } else if (tag === "table") {
      if (heading && /specification/i.test(heading)) tables.push(body);
      intro = false;
    } else if (tag === "p" && intro) {
      paragraphs.push(body);
    }
  }

  const bullets = select(lists.flatMap(features), max);
  if (bullets.length) return bullets;
  const rows = select(tables.flatMap(specifications), max);
  if (rows.length) return rows;
  return select(paragraphs.flatMap(introSentences), max);
}