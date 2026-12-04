import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchAllProducts } from "./shopify";

function product(handle: string) {
  return {
    node: {
      id: handle,
      title: handle,
      description: "",
      handle,
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-02T00:00:00Z",
      productType: "Lingerie",
      tags: [],
      seo: { title: null, description: null },
      priceRange: { minVariantPrice: { amount: "10.00", currencyCode: "USD" } },
      images: { edges: [] },
      variants: { edges: [] },
      options: [],
    },
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("fetchAllProducts", () => {
  it("follows cursors until the last page without a product-type query", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        data: {
          products: {
            pageInfo: { hasNextPage: true, endCursor: "cursor-2" },
            edges: [product("first")],
          },
        },
      }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        data: {
          products: {
            pageInfo: { hasNextPage: false, endCursor: null },
            edges: [product("second")],
          },
        },
      }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const products = await fetchAllProducts();

    expect(products.map((item) => item.node.handle)).toEqual(["first", "second"]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const firstRequest = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    const secondRequest = JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string);
    expect(firstRequest.query).toContain("products(first: 100, after: $cursor)");
    expect(firstRequest.query).not.toContain("query: $query");
    expect(firstRequest.variables).toEqual({ cursor: null });
    expect(secondRequest.variables).toEqual({ cursor: "cursor-2" });
  });

  it("throws instead of returning a partial catalog when a page fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("unavailable", { status: 503 })));
    await expect(fetchAllProducts()).rejects.toThrow("HTTP error! status: 503");
  });
});
