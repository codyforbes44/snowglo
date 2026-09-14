import { toast } from "sonner";

export const SHOPIFY_API_VERSION = "2025-07";
export const SHOPIFY_STORE_PERMANENT_DOMAIN =
  "snowglo-style-app-8ziyw-ipye8ifw.myshopify.com";
export const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
export const SHOPIFY_STOREFRONT_TOKEN = "4e2848c515862ac498a86838013eefd1";

export interface ShopifyProduct {
  node: {
    id: string;
    title: string;
    description: string;
    handle: string;
    productType: string;
    tags: string[];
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
  productType
  tags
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

export const STOREFRONT_QUERY = `
  query GetProducts($first: Int!, $query: String) {
    products(first: $first, query: $query) {
      edges { node { ${PRODUCT_FIELDS} } }
    }
  }
`;

export const PRODUCT_BY_HANDLE_QUERY = `
  query GetProduct($handle: String!) {
    product(handle: $handle) { ${PRODUCT_FIELDS} }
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

export async function fetchProducts(query?: string): Promise<ShopifyProduct[]> {
  const data = await storefrontApiRequest(STOREFRONT_QUERY, {
    first: 50,
    query: query ?? null,
  });
  return data?.data?.products?.edges ?? [];
}

export async function fetchProductByHandle(
  handle: string,
): Promise<ShopifyProduct | null> {
  const data = await storefrontApiRequest(PRODUCT_BY_HANDLE_QUERY, { handle });
  const product = data?.data?.product;
  return product ? { node: product } : null;
}

export const COLLECTIONS = [
  {
    handle: "bodysuits",
    name: "Bodysuits",
    blurb: "Second-skin silhouettes cut for the after hours.",
    query: "product_type:Bodysuits OR tag:bodysuits OR title:bodysuit*",
  },
  {
    handle: "clubwear",
    name: "Clubwear",
    blurb: "High-shine pieces built for the dance floor.",
    query: "product_type:Clubwear OR tag:clubwear",
  },
  {
    handle: "lingerie",
    name: "Lingerie",
    blurb: "Lace, mesh and satin in a quiet, deliberate palette.",
    query: "product_type:Lingerie OR tag:lingerie",
  },
  {
    handle: "costumes",
    name: "Costumes",
    blurb: "Character pieces with a couture finish.",
    query: "product_type:Costumes OR tag:costumes OR title:costume*",
  },
] as const;

/** Jessica's private signature line — kept out of COLLECTIONS so it keeps its own page. */
export const SIGNATURE_COLLECTION = {
  handle: "signature",
  name: "The Signature Line",
  blurb:
    "Three pieces designed by Jessica herself, made in small runs and numbered in the order she finished them.",
  query: "product_type:Signature OR tag:signature",
} as const;

export function getCollection(handle: string) {
  return COLLECTIONS.find((c) => c.handle === handle);
}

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

