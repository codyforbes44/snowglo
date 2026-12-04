import { describe, expect, it } from "vitest";

import {
  CATEGORIES,
  categoryForType,
  categorySlugForCollectionHandle,
} from "./categories";

describe("category mapping", () => {
  it("contains the thirteen general categories plus collection-only Game Day", () => {
    expect(CATEGORIES).toHaveLength(14);
    expect(categorySlugForCollectionHandle("game-day")).toBe("game-day");
    expect(CATEGORIES.find((category) => category.slug === "game-day")?.productTypes).toEqual([]);
  });

  it("maps fallback product types to their configured category", () => {
    expect(categoryForType("Bras")?.slug).toBe("lingerie");
    expect(categoryForType("Jumpsuits & Rompers")?.slug).toBe("dresses");
    expect(categoryForType("T-Shirts & Tanks")?.slug).toBe("tops");
    expect(categoryForType("Tights")?.slug).toBe("socks-hosiery");
  });

  it("maps every legacy collection candidate to the category slug", () => {
    expect(categorySlugForCollectionHandle("lingerie-intimates")).toBe("lingerie");
    expect(categorySlugForCollectionHandle("tops-sweaters-cardigans")).toBe("tops");
    expect(categorySlugForCollectionHandle("accessories-bags-hats-sunglasses-gifts")).toBe("accessories");
    expect(categorySlugForCollectionHandle("unknown-collection")).toBeUndefined();
  });
});
