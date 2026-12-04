import { describe, expect, it } from "vitest";

import {
  cleanProductDescription,
  productMetaDescription,
  summarizeProductText,
} from "./seo";

describe("productMetaDescription", () => {
  it("prefers a non-empty Shopify SEO description", () => {
    const description = productMetaDescription({
      title: "Lace Bodysuit",
      description: "Supplier copy",
      seo: { title: null, description: "Romantic black lace, chosen by Jessica." },
    });
    expect(description).toBe("Romantic black lace, chosen by Jessica. Discreet delivery, secure checkout.");
  });

  it("removes supplier boilerplate and leading list numbering", () => {
    const cleaned = cleanProductDescription(`<p>1. Soft floral lace with adjustable straps.</p>
      Fabric type: polyester<br>Please allow 1-3cm error
      <p>Contact customer service for sizing.</p><p>Designed for an easy, close fit.</p>`);
    expect(cleaned).toBe("Soft floral lace with adjustable straps. Designed for an easy, close fit.");
  });

  it("never cuts the first long sentence mid-word", () => {
    const description = productMetaDescription({
      title: "Silk Robe",
      description: "A flowing silk robe with a beautifully draped silhouette, delicate lace cuffs, a removable waist tie, and an elegant open front for romantic evenings at home",
      seo: { title: null, description: null },
    });
    expect(description.length).toBeLessThanOrEqual(155);
    expect(description).toMatch(/…$/);
    expect(description).not.toMatch(/\s…$/);
    expect(description).toMatch(/\b(?:beautifully|draped|silhouette|delicate|lace|cuffs|removable|waist|tie|elegant|open|front|romantic|evenings|at|home)…$/);
    expect(description).toContain("beautifully");
  });

  it("uses complete sentences rather than clipping a later sentence", () => {
    const first = "A soft stretch-lace set with adjustable straps.";
    const second = "The high-waisted brief has a full-coverage back and a soft cotton lining for comfortable evenings.";
    expect(summarizeProductText(`${first} ${second}`, first.length + 10)).toBe(first);
  });

  it("falls back to the title rather than cutting a single long word", () => {
    expect(productMetaDescription({
      title: "Afterglow Bra",
      description: "A".repeat(200),
      seo: { title: null, description: null },
    })).toBe("Afterglow Bra from Jessica Snow's curated collection. Discreet delivery, secure checkout.");
  });

  it("falls back to the product title when no usable copy remains", () => {
    expect(productMetaDescription({
      title: "Afterglow Bra",
      description: "Fabric type: lace\nPacking list: one bra",
      seo: { title: null, description: "  " },
    })).toBe("Afterglow Bra from Jessica Snow's curated collection. Discreet delivery, secure checkout.");
  });

  it("only adds the delivery note when the complete description fits 160 characters", () => {
    const seo = "A".repeat(130);
    const description = productMetaDescription({
      title: "Test",
      description: "",
      seo: { title: null, description: seo },
    });
    expect(description).toBe(seo);
    expect(description).toHaveLength(130);
  });
});
