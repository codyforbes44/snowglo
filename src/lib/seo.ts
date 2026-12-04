export interface ProductSeoFields {
  title: string;
  description: string;
  seo?: { title: string | null; description: string | null } | null;
}

const BOILERPLATE_MARKERS = [
  "Fabric type:",
  "Closure type:",
  "Product Image:",
  "Packing list",
  "Asian size",
  "Please allow 1-3cm error",
  "Size chart",
  "Size-chart",
  "Contact customer service",
];

const LEADING_SECTION_LABEL =
  /^(?:overview|product\s+information|product\s+details|description|details|features?|specifications?|highlights(?:\s+undefined)?)\s*:?[ \t]*/i;
const LEADING_SHIP_TO =
  /^ship\s*to\s*:\s*.*?(?=(?:overview|product\s+information|product\s+details|description|details|features?|specifications?|highlights)\b)/i;

function stripLeadingSupplierLabels(text: string): string {
  let cleaned = text.trim();
  let previous = "";
  while (cleaned !== previous) {
    previous = cleaned;
    cleaned = cleaned
      .replace(LEADING_SECTION_LABEL, "")
      .replace(/^available[ \t]*/i, "")
      .replace(LEADING_SHIP_TO, "")
      .trimStart();
  }
  return cleaned;
}

function looksLikeSpecSheet(text: string): boolean {
  const lead = text.slice(0, 155);
  return (lead.match(/(?:^|\s)[A-Za-z][A-Za-z /&-]{0,30}:\s*\S+/g)?.length ?? 0) >= 2;
}

function decodeEntities(text: string): string {
  const named: Record<string, string> = {
    amp: "&",
    apos: "'",
    gt: ">",
    hellip: "…",
    lt: "<",
    nbsp: " ",
    quot: '"',
  };
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    const lower = code.toLowerCase();
    if (lower.startsWith("#x")) {
      const value = Number.parseInt(lower.slice(2), 16);
      return Number.isFinite(value) ? String.fromCodePoint(value) : entity;
    }
    if (lower.startsWith("#")) {
      const value = Number.parseInt(lower.slice(1), 10);
      return Number.isFinite(value) ? String.fromCodePoint(value) : entity;
    }
    return named[lower] ?? entity;
  });
}

/** Remove HTML and supplier-only boilerplate while retaining useful product copy. */
export function cleanProductDescription(description: string): string {
  const withLineBreaks = description
    .replace(/<\s*br\s*\/?\s*>/gi, "\n")
    .replace(/<\s*\/\s*(?:p|div|li|h[1-6]|tr)\s*>/gi, "\n");
  let text = decodeEntities(withLineBreaks.replace(/<[^>]*>/g, " "))
    .replace(/\s*\d+\.(?=[A-Z])/g, "\n");

  // Suppliers often place several fragments on one line. Give each marker a
  // fresh line so the line filter below removes only the boilerplate fragment.
  for (const marker of BOILERPLATE_MARKERS) {
    text = text.replace(new RegExp(marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), `\n${marker}`);
  }

  return stripLeadingSupplierLabels(
    text
      .split(/\r?\n/)
      .map((line) => line.replace(/\s+/g, " ").trim())
      .filter((line) => {
        if (!line) return false;
        return !/^(?:fabric type|closure type|product image|packing list|asian size|please allow\s*1\s*[-–]\s*3\s*cm error|size\s*-?\s*chart|contact\s+(?:customer\s+service|us)|customer\s+service)\b/i.test(line);
      })
      .map((line) => line.replace(/^\d+[.)]\s*/, ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

function truncateAtWord(text: string, maxLength: number): string {
  const candidate = text.slice(0, maxLength - 1);
  const lastSpace = candidate.lastIndexOf(" ");
  if (lastSpace <= 0) return "";
  return `${candidate.slice(0, lastSpace).trimEnd()}…`;
}

/** Complete sentences up to 155 characters, with a word-safe ellipsis fallback. */
export function summarizeProductText(text: string, maxLength = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= maxLength) return clean;

  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  let summary = "";
  for (const sentence of sentences) {
    const candidate = summary ? `${summary} ${sentence}` : sentence;
    if (candidate.length > maxLength) break;
    summary = candidate;
  }
  return summary || truncateAtWord(sentences[0] ?? clean, maxLength);
}

const DELIVERY_NOTE = " Discreet delivery, secure checkout.";

export function productMetaDescription(product: ProductSeoFields): string {
  const suppliedSeo = product.seo?.description?.replace(/\s+/g, " ").trim();
  const fallback = `${product.title} from Jessica Snow's curated collection.`;
  const cleaned = cleanProductDescription(product.description);
  const base = suppliedSeo ||
    (looksLikeSpecSheet(cleaned) ? "" : summarizeProductText(cleaned)) ||
    fallback;
  const punctuatedBase = /[.!?…]$/.test(base) ? base : `${base}.`;
  return punctuatedBase.length + DELIVERY_NOTE.length <= 160
    ? `${punctuatedBase}${DELIVERY_NOTE}`
    : base;
}
