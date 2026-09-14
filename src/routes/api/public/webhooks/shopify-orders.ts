import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

type ShopifyLineItem = {
  title?: string;
  variant_title?: string | null;
  quantity?: number;
  price?: string;
};

type ShopifyFulfillment = {
  tracking_company?: string | null;
  tracking_number?: string | null;
  tracking_url?: string | null;
  status?: string | null;
};

type ShopifyOrder = {
  id?: number;
  order_number?: number;
  name?: string;
  email?: string | null;
  contact_email?: string | null;
  created_at?: string;
  financial_status?: string | null;
  fulfillment_status?: string | null;
  total_price?: string;
  currency?: string;
  line_items?: ShopifyLineItem[];
  shipping_address?: Record<string, unknown> | null;
  fulfillments?: ShopifyFulfillment[];
};

function verify(body: string, header: string | null, secret: string) {
  if (!header) return false;
  const expected = createHmac("sha256", secret).update(body, "utf8").digest("base64");
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const Route = createFileRoute("/api/public/webhooks/shopify-orders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["SHOPIFY_WEBHOOK_SECRET"];
        if (!secret) return new Response("Not configured", { status: 503 });

        const body = await request.text();
        if (!verify(body, request.headers.get("x-shopify-hmac-sha256"), secret)) {
          return new Response("Invalid signature", { status: 401 });
        }

        let order: ShopifyOrder;
        try {
          order = JSON.parse(body) as ShopifyOrder;
        } catch {
          return new Response("Bad payload", { status: 400 });
        }

        const email = (order.email ?? order.contact_email ?? "").trim();
        if (!order.id || !email) return new Response("ok");

        const tracking = (order.fulfillments ?? [])
          .filter((f) => f.tracking_number || f.tracking_url)
          .map((f) => ({
            company: f.tracking_company ?? null,
            number: f.tracking_number ?? null,
            url: f.tracking_url ?? null,
            status: f.status ?? null,
          }));

        const lineItems = (order.line_items ?? []).map((item) => ({
          title: item.title ?? "Item",
          size: item.variant_title ?? null,
          quantity: item.quantity ?? 1,
          price: item.price ?? "0",
        }));

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.from("orders").upsert(
          {
            shopify_order_id: order.id,
            order_number: order.name ?? `#${order.order_number ?? order.id}`,
            email,
            ordered_at: order.created_at ?? new Date().toISOString(),
            financial_status: order.financial_status ?? null,
            fulfillment_status: order.fulfillment_status ?? null,
            total_price: Number(order.total_price ?? 0),
            currency: order.currency ?? "USD",
            line_items: lineItems,
            shipping_address: (order.shipping_address ?? null) as never,
            tracking,
          },
          { onConflict: "shopify_order_id" },
        );

        if (error) return new Response("Store error", { status: 500 });
        return new Response("ok");
      },
    },
  },
});
