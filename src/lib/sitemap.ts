import { SITE_URL } from "@/lib/categories";
import { fetchAllProducts, type ShopifyProduct } from "@/lib/shopify";

const STATIC = ["", "/signature", "/stylist", "/about", "/community", "/contact", "/careers", "/donate", "/size-guide", "/shipping", "/returns", "/privacy", "/terms"];

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function sitemapResponse(
  getProducts: () => Promise<ShopifyProduct[]> = fetchAllProducts,
): Promise<Response> {
  let products: ShopifyProduct[];
  try {
    products = await getProducts();
  } catch {
    return new Response("The product catalog is temporarily unavailable.", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "Retry-After": "300",
      },
    });
  }

  const staticUrls = STATIC.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`);
  const productUrls = [...products]
    .sort((a, b) => a.node.handle.localeCompare(b.node.handle))
    .map(
      ({ node }) =>
        `  <url><loc>${SITE_URL}/product/${escapeXml(node.handle)}</loc>${node.updatedAt ? `<lastmod>${escapeXml(node.updatedAt)}</lastmod>` : ""}</url>`,
    );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...staticUrls, ...productUrls].join("\n")}\n</urlset>\n`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
  });
}
