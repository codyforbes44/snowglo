/** Browsable shop categories, mapped to the store's product types. */
export const CATEGORIES = [
  { slug: "lingerie", label: "Lingerie", productType: "Lingerie" },
  { slug: "bras", label: "Bras", productType: "Bras" },
  { slug: "panties", label: "Panties", productType: "Panties" },
  { slug: "swimwear", label: "Swimwear", productType: "Swimwear & Beachwear" },
  { slug: "costumes", label: "Costumes", productType: "Costumes & Uniforms" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];

export function categoryForType(productType: string) {
  return CATEGORIES.find((c) => c.productType === productType);
}

export function categoryBySlug(slug?: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export const SITE_URL = "https://snowglo.me";
