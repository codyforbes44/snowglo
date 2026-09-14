import { queryOptions } from "@tanstack/react-query";

import { fetchProductByHandle, fetchProducts, type ShopifyProduct } from "./shopify";

// Short window so price, variant and image edits made in Shopify show up
// on the next visit or tab focus without a deploy.
const STALE = 60 * 1000;

export function productsQuery(key: string, query?: string) {
  return queryOptions({
    queryKey: ["products", key],
    queryFn: () => fetchProducts(query),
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

export type SortKey = "featured" | "price-asc" | "price-desc" | "title";

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "title", label: "A – Z" },
];

const price = (p: ShopifyProduct) =>
  parseFloat(p.node.priceRange.minVariantPrice.amount);

export function sortProducts(products: ShopifyProduct[], sort: SortKey) {
  const list = [...products];
  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => price(a) - price(b));
    case "price-desc":
      return list.sort((a, b) => price(b) - price(a));
    case "title":
      return list.sort((a, b) => a.node.title.localeCompare(b.node.title));
    default:
      return list;
  }
}
