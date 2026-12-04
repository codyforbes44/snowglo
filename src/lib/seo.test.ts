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

  it("strips chained supplier headings, availability and shipping fragments", () => {
    expect(productMetaDescription({
      title: "Home Accent",
      description: "Highlights undefined Specification Available Ship to:United States Details Elevate your home with timeless style.",
      seo: { title: null, description: null },
    })).toBe("Elevate your home with timeless style. Discreet delivery, secure checkout.");
  });

  it("uses the curated fallback when the lead is a spec sheet", () => {
    expect(productMetaDescription({
      title: "Geometric Necklace",
      description: "Product information: Material: alloy Style: Women's Modeling: geometric",
      seo: { title: null, description: null },
    })).toBe("Geometric Necklace from Jessica Snow's curated collection. Discreet delivery, secure checkout.");
  });

  it("removes an Overview label and punctuates the delivery note", () => {
    expect(productMetaDescription({
      title: "Everyday Set",
      description: "Overview: Unique design",
      seo: { title: null, description: null },
    })).toBe("Unique design. Discreet delivery, secure checkout.");
  });

  it("adds a period before the delivery note when product copy has none", () => {
    expect(productMetaDescription({
      title: "Football Heart Baseball Cap",
      description: "Football Gifts For Women Men Football Heart Baseball Cap",
      seo: { title: null, description: null },
    })).toBe("Football Gifts For Women Men Football Heart Baseball Cap. Discreet delivery, secure checkout.");
  });

  it("splits inline numbered items before removing marker lines", () => {
    expect(cleanProductDescription(
      "Loving 1.Size chart: see below 2.Proud Football Dad Design: soft cotton for game day.",
    )).toBe("Loving Proud Football Dad Design: soft cotton for game day.");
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
