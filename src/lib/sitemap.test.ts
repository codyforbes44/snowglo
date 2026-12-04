import { describe, expect, it } from "vitest";

import { sitemapResponse } from "./sitemap";
import type { ShopifyProduct } from "./shopify";

function product(handle: string, updatedAt: string): ShopifyProduct {
  return { node: { handle, updatedAt } } as ShopifyProduct;
}

describe("sitemapResponse", () => {
  it("uses sorted www product URLs with their Shopify updatedAt timestamps", async () => {
    const response = await sitemapResponse(async () => [
      product("zen-robe", "2026-02-02T00:00:00Z"),
      product("afterglow-bra", "2026-01-01T00:00:00Z"),
    ]);
    const xml = await response.text();

    expect(response.status).toBe(200);
    expect(xml.indexOf("/product/afterglow-bra")).toBeLessThan(xml.indexOf("/product/zen-robe"));
    expect(xml).toContain("<loc>https://www.snowglo.me/product/afterglow-bra</loc><lastmod>2026-01-01T00:00:00Z</lastmod>");
    expect(xml).not.toContain("<loc>https://snowglo.me");
    expect(xml.match(/<url>/g)).toHaveLength(15);
  });

  it("returns a retryable 503 instead of a static-only sitemap on catalog failure", async () => {
    const response = await sitemapResponse(async () => {
      throw new Error("Shopify unavailable");
    });

    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("300");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.text()).not.toContain("<urlset");
  });
});
