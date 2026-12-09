export interface ProductFaq {
  question: string;
  answer: string;
}

const decodeEntities = (value: string): string =>
  value.replace(/&(?:amp|lt|gt|quot|nbsp|#39);/gi, (entity) => {
    const entities: Record<string, string> = {
      "&amp;": "&",
      "&lt;": "<",
      "&gt;": ">",
      "&quot;": '"',
      "&#39;": "'",
      "&nbsp;": " ",
    };
    return entities[entity.toLowerCase()] ?? entity;
  });

const plainText = (html: string): string =>
  decodeEntities(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

/** Extract consecutive question/answer pairs from the product description's FAQ section. */
export function extractFaqs(html: string): ProductFaq[] {
  const sectionStart = /<h2\b[^>]*>\s*Frequently asked questions\s*<\/h2>/i.exec(html);
  if (!sectionStart) return [];

  const afterHeading = html.slice(sectionStart.index + sectionStart[0].length);
  const nextHeading = /<h2\b[^>]*>/i.exec(afterHeading);
  const section = nextHeading ? afterHeading.slice(0, nextHeading.index) : afterHeading;
  const pairPattern = /<h3\b[^>]*>([\s\S]*?)<\/h3>\s*<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  const faqs: ProductFaq[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = pairPattern.exec(section)) !== null) {
    if (section.slice(cursor, match.index).trim()) break;
    const question = plainText(match[1] ?? "");
    const answer = plainText(match[2] ?? "");
    if (question && answer) faqs.push({ question, answer });
    cursor = pairPattern.lastIndex;
  }

  return faqs;
}
