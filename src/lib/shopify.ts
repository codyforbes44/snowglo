import { toast } from "sonner";

export const SHOPIFY_API_VERSION = "2025-07";
export const SHOPIFY_STORE_PERMANENT_DOMAIN =
  "remix-of-jewelry-store-website-template-lq9p3-qgbdrzew.myshopify.com";
export const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
export const SHOPIFY_STOREFRONT_TOKEN = "6ef8b26ae3537d55959739c0c9a4ecfa";

export interface ShopifyProduct {
  node: {
    id: string;
    title: string;
    description: string;
    handle: string;
    createdAt: string;
    updatedAt: string;
    productType: string;
    tags: string[];
    seo: { title: string | null; description: string | null };
    priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
    images: { edges: Array<{ node: { url: string; altText: string | null } }> };
    variants: {
      edges: Array<{
        node: {
          id: string;
          title: string;
          price: { amount: string; currencyCode: string };
          availableForSale: boolean;
          selectedOptions: Array<{ name: string; value: string }>;
        };
      }>;
    };
    options: Array<{ name: string; values: string[] }>;
  };
}

const PRODUCT_FIELDS = `
  id
  title
  description
  handle
  createdAt
  updatedAt
  productType
  tags
  seo { title description }
  priceRange { minVariantPrice { amount currencyCode } }
  images(first: 5) { edges { node { url altText } } }
  variants(first: 20) {
    edges {
      node {
        id
        title
        price { amount currencyCode }
        availableForSale
        selectedOptions { name value }
      }
    }
  }
  options { name values }
`;

export const PRODUCT_BY_HANDLE_QUERY = `
  query GetProduct($handle: String!) {
    product(handle: $handle) { ${PRODUCT_FIELDS} }
  }
`;

const ALL_PRODUCTS_QUERY = `
  query GetAllProducts($cursor: String) {
    products(first: 100, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      edges { node { ${PRODUCT_FIELDS} } }
    }
  }
`;

const COLLECTION_PRODUCTS_QUERY = `
  query GetCollectionProducts($handle: String!, $cursor: String) {
    collection(handle: $handle) {
      products(first: 100, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        edges { node { ${PRODUCT_FIELDS} } }
      }
    }
  }
`;

export async function storefrontApiRequest(query: string, variables: unknown = {}) {
  const response = await fetch(SHOPIFY_STOREFRONT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (response.status === 402) {
    toast.error("Shopify: Payment required", {
      description:
        "Shopify API access requires an active Shopify billing plan. Visit https://admin.shopify.com to upgrade.",
    });
    return;
  }

  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

  const data = await response.json();
  if (data.errors) {
    throw new Error(
      `Error calling Shopify: ${data.errors.map((e: { message: string }) => e.message).join(", ")}`,
    );
  }
  return data;
}

type ProductPage = {
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
  edges: ShopifyProduct[];
};

async function collectProductPages(
  getPage: (cursor: string | null) => Promise<ProductPage | undefined>,
): Promise<ShopifyProduct[]> {
  const products: ShopifyProduct[] = [];
  const seenCursors = new Set<string>();
  let cursor: string | null = null;

  do {
    const page = await getPage(cursor);
    if (!page) throw new Error("Shopify returned an incomplete product page.");
    products.push(...page.edges);

    const nextCursor = page.pageInfo.endCursor;
    if (page.pageInfo.hasNextPage) {
      if (!nextCursor || seenCursors.has(nextCursor)) {
        throw new Error("Shopify returned an invalid product pagination cursor.");
      }
      seenCursors.add(nextCursor);
    }
    cursor = page.pageInfo.hasNextPage ? nextCursor : null;
  } while (cursor);

  return products;
}

/** Fetch the complete live catalog, 100 products per Storefront API request. */
export async function fetchAllProducts(): Promise<ShopifyProduct[]> {
  return collectProductPages(async (cursor) => {
    const data = await storefrontApiRequest(ALL_PRODUCTS_QUERY, { cursor });
    return data?.data?.products as ProductPage | undefined;
  });
}

/** Fetch every product in one Shopify collection, or an empty list if it does not exist. */
export async function fetchCollectionProducts(handle: string): Promise<ShopifyProduct[]> {
  let collectionMissing = false;
  const products = await collectProductPages(async (cursor) => {
    const data = await storefrontApiRequest(COLLECTION_PRODUCTS_QUERY, { handle, cursor });
    const collection = data?.data?.collection;
    if (!collection) {
      collectionMissing = true;
      return {
        pageInfo: { hasNextPage: false, endCursor: null },
        edges: [],
      } satisfies ProductPage;
    }
    return collection.products as ProductPage | undefined;
  });
  return collectionMissing ? [] : products;
}

/**
 * Lightweight collection lookup used to choose category chips without downloading
 * every collection just to discover whether it is empty.
 */
export async function fetchCollectionAvailability(
  handles: readonly string[],
): Promise<Record<string, boolean>> {
  const uniqueHandles = [...new Set(handles)];
  if (uniqueHandles.length === 0) return {};

  const declarations = uniqueHandles.map((_, i) => `$handle${i}: String!`).join(", ");
  const aliases = uniqueHandles
    .map(
      (_, i) =>
        `collection${i}: collection(handle: $handle${i}) { products(first: 1) { edges { node { id } } } }`,
    )
    .join("\n");
  const variables = Object.fromEntries(uniqueHandles.map((handle, i) => [`handle${i}`, handle]));
  const data = await storefrontApiRequest(
    `query GetCollectionAvailability(${declarations}) { ${aliases} }`,
    variables,
  );
  if (!data?.data) throw new Error("Shopify returned an incomplete collection response.");

  return Object.fromEntries(
    uniqueHandles.map((handle, i) => {
      const collection = data.data[`collection${i}`] as
        | { products: { edges: Array<{ node: { id: string } }> } }
        | null
        | undefined;
      return [handle, Boolean(collection && collection.products.edges.length > 0)];
    }),
  );
}

export async function fetchProductByHandle(
  handle: string,
): Promise<ShopifyProduct | null> {
  const data = await storefrontApiRequest(PRODUCT_BY_HANDLE_QUERY, { handle });
  if (!data?.data) throw new Error("Shopify returned an incomplete product response.");
  const product = data.data.product;
  return product ? { node: product } : null;
}

/** Jessica's curated collection — the entire SnowGlo catalogue. */
export const SIGNATURE_COLLECTION = {
  handle: "signature",
  name: "Shop the Collection",
  blurb:
    "Jessica's curated collection — lingerie, swim, dresses, jewelry and more, picked piece by piece from the SnowGlo catalogue.",
} as const;

export function money(amount: string | number, currency = "USD") {
  const n = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(n);
}

/** Ask the Shopify CDN for a right-sized image instead of the original. */
export function imageUrl(url: string, width: number) {
  try {
    const u = new URL(url);
    u.searchParams.set("width", String(width));
    return u.toString();
  } catch {
    return url;
  }
}

export function imageSrcSet(url: string, widths = [320, 480, 640, 960, 1280]) {
  return widths.map((w) => `${imageUrl(url, w)} ${w}w`).join(", ");
}
