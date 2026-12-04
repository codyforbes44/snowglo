import { queryOptions } from "@tanstack/react-query";

import { fetchCategoryDirectory } from "./categories";
import {
  fetchAllProducts,
  fetchCollectionProducts,
  fetchProductByHandle,
  type ShopifyProduct,
} from "./shopify";

// Short window so price, variant and image edits made in Shopify show up
// on the next visit or tab focus without a deploy.
const STALE = 60 * 1000;

export function productsQuery() {
  return queryOptions({
    queryKey: ["products", "all"],
    queryFn: fetchAllProducts,
    staleTime: STALE,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function collectionProductsQuery(handle: string) {
  return queryOptions({
    queryKey: ["collection-products", handle],
    queryFn: () => fetchCollectionProducts(handle),
    staleTime: STALE,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function categoryDirectoryQuery(products: ShopifyProduct[]) {
  return queryOptions({
    queryKey: [
      "category-directory",
      products.map((product) => `${product.node.handle}:${product.node.updatedAt}`),
    ],
    queryFn: () => fetchCategoryDirectory(products),
    staleTime: STALE,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export function productQuery(handle: string) {
  return queryOptions({
    queryKey: ["product", handle],
    queryFn: () => fetchProductByHandle(handle),
    staleTime: STALE,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

export const SORT_KEYS = ["featured", "newest", "price-asc", "price-desc", "title"] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "title", label: "A – Z" },
];

/** Normalise any URL value to a known sort key (unknown → featured). */
export function toSortKey(v: unknown): SortKey {
  return (SORT_KEYS as readonly string[]).includes(String(v)) ? (v as SortKey) : "featured";
}

const price = (p: ShopifyProduct) =>
  parseFloat(p.node.priceRange.minVariantPrice.amount) || 0;

const inStock = (p: ShopifyProduct) =>
  p.node.variants.edges.some((v) => v.node.availableForSale);

/**
 * Stable sort. Sold-out pieces always sink to the end so shoppers see
 * buyable items first; ties keep the store's featured order.
 */
export function sortProducts(products: ShopifyProduct[], sort: SortKey = "featured") {
  const cmp: Record<SortKey, (a: ShopifyProduct, b: ShopifyProduct) => number> = {
    featured: () => 0,
    newest: (a, b) => Date.parse(b.node.createdAt) - Date.parse(a.node.createdAt),
    "price-asc": (a, b) => price(a) - price(b),
    "price-desc": (a, b) => price(b) - price(a),
    title: (a, b) => a.node.title.localeCompare(b.node.title, "en", { sensitivity: "base" }),
  };
  return products
    .map((p, i) => ({ p, i, s: inStock(p) ? 0 : 1 }))
    .sort((a, b) => a.s - b.s || cmp[sort](a.p, b.p) || a.i - b.i)
    .map((x) => x.p);
}
