import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  SHOPIFY_STOREFRONT_TOKEN,
  SHOPIFY_STOREFRONT_URL,
  SIGNATURE_COLLECTION,
} from "./shopify";

const Input = z.object({
  style: z.string().trim().min(3).max(600),
  fit: z.string().trim().max(400).default(""),
  occasion: z.string().trim().max(300).default(""),
  budget: z.string().trim().max(40).default(""),
});

export type StylistPick = {
  handle: string;
  title: string;
  price: string;
  currency: string;
  image: string | null;
  productType: string;
  reason: string;
};

export type StylistResult =
  | { ok: true; intro: string; picks: StylistPick[] }
  | { ok: false; error: string };

const QUERY = `query($q: String) { products(first: 60, query: $q) { edges { node {
  handle title description productType tags
  priceRange { minVariantPrice { amount currencyCode } }
  images(first: 1) { edges { node { url } } }
  variants(first: 10) { edges { node { title availableForSale } } }
} } } }`;

type Node = {
  handle: string; title: string; description: string; productType: string; tags: string[];
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
  images: { edges: Array<{ node: { url: string } }> };
  variants: { edges: Array<{ node: { title: string; availableForSale: boolean } }> };
};

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["intro", "picks"],
  properties: {
    intro: { type: "string" },
    picks: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["handle", "reason"],
        properties: { handle: { type: "string" }, reason: { type: "string" } },
      },
    },
  },
};

export const recommendProducts = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }): Promise<StylistResult> => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { ok: false, error: "The stylist isn't configured yet." };

    const shopRes = await fetch(SHOPIFY_STOREFRONT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
      },
      body: JSON.stringify({ query: QUERY, variables: { q: SIGNATURE_COLLECTION.query } }),
    });
    if (!shopRes.ok) return { ok: false, error: "We couldn't load the collection. Please try again." };
    const shopJson = await shopRes.json();
    const nodes: Node[] = (shopJson?.data?.products?.edges ?? []).map((e: { node: Node }) => e.node);
    if (!nodes.length) return { ok: false, error: "The collection is empty right now." };

    const catalog = nodes
      .map((n) => {
        const sizes = n.variants.edges.filter((v) => v.node.availableForSale).map((v) => v.node.title).join("/");
        return `- ${n.handle} | ${n.title} | ${n.productType} | $${Number(n.priceRange.minVariantPrice.amount).toFixed(0)} | sizes: ${sizes || "n/a"} | ${n.description.replace(/\s+/g, " ").slice(0, 160)}`;
      })
      .join("\n");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        reasoning: { effort: "low" },
        instructions:
          "You are Jessica Snow's personal stylist for SnowGlo, a curated intimate-apparel boutique. Recommend 3 to 5 products ONLY from the catalog, using exact handles. Each reason: one warm, tasteful sentence (max 25 words) linking the piece to the shopper's style, fit and occasion. Intro: one sentence. Never invent products.",
        input: `Shopper:\nStyle: ${data.style}\nFit: ${data.fit || "not specified"}\nOccasion: ${data.occasion || "not specified"}\nBudget: ${data.budget || "any"}\n\nCatalog (handle | title | type | price | sizes | notes):\n${catalog}`,
        text: { format: { type: "json_schema", name: "picks", strict: true, schema: SCHEMA } },
      }),
    });

    if (!res.ok || !res.body) {
      if (res.status === 429) return { ok: false, error: "The stylist is busy — please try again in a moment." };
      if (res.status === 402) return { ok: false, error: "The stylist is temporarily unavailable." };
      return { ok: false, error: "The stylist couldn't answer right now. Please try again." };
    }

    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    let text = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload);
          if (ev.type === "response.output_text.delta") text += ev.delta;
        } catch { /* ignore partial */ }
      }
    }

    let parsed: { intro: string; picks: Array<{ handle: string; reason: string }> };
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ok: false, error: "The stylist couldn't answer right now. Please try again." };
    }

    const byHandle = new Map(nodes.map((n) => [n.handle, n]));
    const picks: StylistPick[] = parsed.picks
      .filter((p) => byHandle.has(p.handle))
      .slice(0, 5)
      .map((p) => {
        const n = byHandle.get(p.handle)!;
        return {
          handle: n.handle,
          title: n.title,
          price: n.priceRange.minVariantPrice.amount,
          currency: n.priceRange.minVariantPrice.currencyCode,
          image: n.images.edges[0]?.node.url ?? null,
          productType: n.productType,
          reason: p.reason,
        };
      });
    if (!picks.length) return { ok: false, error: "No close matches — try describing your style differently." };
    return { ok: true, intro: parsed.intro, picks };
  });
