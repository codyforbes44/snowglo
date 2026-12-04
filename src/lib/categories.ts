import {
  fetchCollectionAvailability,
  type ShopifyProduct,
} from "@/lib/shopify";

/** Shopify collection candidates first; product types are the fallback. */
export const CATEGORIES = [
  {
    slug: "lingerie",
    label: "Lingerie & Intimates",
    collectionHandles: ["lingerie-intimates", "lingerie"],
    productTypes: ["Lingerie", "Bras", "Panties", "Intimates & Shapewear", "Shapewear"],
  },
  {
    slug: "swimwear",
    label: "Swimwear",
    collectionHandles: ["swimwear"],
    productTypes: ["Swimwear & Beachwear", "Swim"],
  },
  {
    slug: "sleep-lounge",
    label: "Sleep & Lounge",
    collectionHandles: ["sleep-lounge"],
    productTypes: ["Sleep", "Loungewear"],
  },
  {
    slug: "activewear",
    label: "Activewear",
    collectionHandles: ["activewear"],
    productTypes: ["Activewear", "Leggings"],
  },
  {
    slug: "dresses",
    label: "Dresses & Jumpsuits",
    collectionHandles: ["dresses-jumpsuits"],
    productTypes: ["Dresses", "Jumpsuits & Rompers"],
  },
  {
    slug: "tops",
    label: "Tops & Sweaters",
    collectionHandles: ["tops-sweaters-cardigans", "tops"],
    productTypes: ["T-Shirts & Tanks", "T-Shirts", "Knit Tops", "Cardigans", "Sweaters", "Sweatshirts"],
  },
  {
    slug: "sets-bottoms",
    label: "Sets & Bottoms",
    collectionHandles: ["sets-bottoms"],
    productTypes: ["Sets", "Bottoms"],
  },
  {
    slug: "outerwear",
    label: "Outerwear",
    collectionHandles: ["outerwear"],
    productTypes: ["Outerwear"],
  },
  {
    slug: "jewelry",
    label: "Jewelry",
    collectionHandles: ["jewelry"],
    productTypes: ["Jewelry"],
  },
  {
    slug: "beauty",
    label: "Beauty & Wellness",
    collectionHandles: ["beauty-wellness", "beauty"],
    productTypes: ["Beauty"],
  },
  {
    slug: "socks-hosiery",
    label: "Socks & Hosiery",
    collectionHandles: ["socks-hosiery"],
    productTypes: ["Socks & Hosiery", "Tights"],
  },
  {
    slug: "accessories",
    label: "Accessories",
    collectionHandles: ["accessories", "accessories-bags-hats-sunglasses-gifts"],
    productTypes: ["Accessories", "Gifts"],
  },
  {
    slug: "costumes",
    label: "Costumes",
    collectionHandles: ["costumes"],
    productTypes: ["Costumes & Uniforms"],
  },
  {
    slug: "game-day",
    label: "Game Day",
    collectionHandles: ["game-day"],
    productTypes: [],
  },
] as const;

export type Category = (typeof CATEGORIES)[number];
export type CategorySlug = Category["slug"];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];

/** A short purchase-first selection for navigation and the home page. */
export const NAV_CATEGORIES = CATEGORIES.filter((c) =>
  (["lingerie", "swimwear", "dresses", "jewelry", "accessories"] as readonly string[]).includes(c.slug),
);

export function categoryForType(productType: string) {
  return CATEGORIES.find((c) => c.productTypes.some((type) => type === productType));
}

export function categoryBySlug(slug?: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function productsForCategoryType(
  products: ShopifyProduct[],
  category: Category,
): ShopifyProduct[] {
  return products.filter((product) =>
    category.productTypes.some((type) => type === product.node.productType),
  );
}

export function categorySlugForCollectionHandle(handle: string): CategorySlug | undefined {
  return CATEGORIES.find(
    (category) =>
      category.slug === handle ||
      category.collectionHandles.some((candidate) => candidate === handle),
  )?.slug;
}

export interface ResolvedCategory {
  category: Category;
  collectionHandle: string | null;
  /** Populated only when the category uses its product-type fallback. */
  products: ShopifyProduct[];
}

/**
 * Resolve every category in one lightweight request. The first existing,
 * non-empty collection wins; otherwise use the full-catalog product types.
 */
export async function fetchCategoryDirectory(
  allProducts: ShopifyProduct[],
): Promise<ResolvedCategory[]> {
  const availability = await fetchCollectionAvailability(
    CATEGORIES.flatMap((category) => [...category.collectionHandles]),
  );

  return CATEGORIES.map((category) => {
    const collectionHandle =
      category.collectionHandles.find((handle) => availability[handle]) ?? null;
    return {
      category,
      collectionHandle,
      products: collectionHandle ? [] : productsForCategoryType(allProducts, category),
    };
  });
}

export const SITE_URL = "https://www.snowglo.me";
