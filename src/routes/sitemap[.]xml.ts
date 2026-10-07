import { createFileRoute } from "@tanstack/react-router";

import { SITE_URL } from "@/lib/categories";
import { SIGNATURE_COLLECTION, fetchProducts } from "@/lib/shopify";

const STATIC = ["", "/signature", "/stylist", "/about", "/community", "/contact", "/careers", "/donate", "/size-guide", "/shipping", "/returns", "/privacy", "/terms"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        let handles: string[] = [];
        try {
          handles = (await fetchProducts(SIGNATURE_COLLECTION.query)).map((p) => p.node.handle);
        } catch {
          handles = [];
        }
        const urls = [...STATIC, ...handles.map((h) => `/product/${h}`)]
          .map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`)
          .join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
