import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { Container, PageHeading } from "@/components/Container";
import { supabase } from "@/integrations/supabase/client";
import { useMember } from "@/lib/member";
import { money } from "@/lib/shopify";

type LineItem = { title: string; size: string | null; quantity: number; price: string };
type Tracking = {
  company: string | null;
  number: string | null;
  url: string | null;
  status: string | null;
};
type OrderRow = {
  id: string;
  order_number: string;
  ordered_at: string;
  financial_status: string | null;
  fulfillment_status: string | null;
  total_price: number;
  currency: string;
  line_items: LineItem[];
  shipping_address: Record<string, string | null> | null;
  tracking: Tracking[];
};

export const Route = createFileRoute("/orders")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Your Orders | SnowGlo" },
      { name: "description", content: "See your SnowGlo orders, delivery status and past purchases." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Your Orders | SnowGlo" },
      {
        property: "og:description",
        content: "See your SnowGlo orders, delivery status and past purchases.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OrdersPage,
});

function statusLabel(order: OrderRow) {
  if (order.fulfillment_status === "fulfilled") return "Delivered / on its way";
  if (order.fulfillment_status === "partial") return "Part of your order has shipped";
  if (order.financial_status === "refunded") return "Refunded";
  if (order.financial_status === "paid") return "Paid — being prepared";
  return "Received";
}

function OrdersPage() {
  const navigate = useNavigate();
  const { userId, email, loading } = useMember();

  useEffect(() => {
    if (!loading && !userId) void navigate({ to: "/auth", replace: true });
  }, [loading, userId, navigate]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["my-orders", email],
    enabled: Boolean(userId),
    queryFn: async (): Promise<OrderRow[]> => {
      const { data: rows, error } = await supabase
        .from("orders")
        .select(
          "id, order_number, ordered_at, financial_status, fulfillment_status, total_price, currency, line_items, shipping_address, tracking",
        )
        .order("ordered_at", { ascending: false });
      if (error) throw error;
      return (rows ?? []) as unknown as OrderRow[];
    },
  });

  if (loading) {
    return (
      <Container className="py-16 sm:py-24">
        <p className="text-sm text-silver/60">Loading your orders…</p>
      </Container>
    );
  }

  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <PageHeading
          eyebrow="Members only"
          title="Your orders"
          intro="Everything you've bought from SnowGlo, with where each order has got to."
        />

        <p className="mt-6 break-words font-mono text-[11px] uppercase tracking-[0.2em] text-silver/45">
          Signed in as {email}
        </p>

        {isLoading && <p className="mt-10 text-sm text-silver/60">Loading your orders…</p>}
        {isError && (
          <p className="mt-10 text-sm text-silver/60">
            Your orders couldn't load. Please refresh the page.
          </p>
        )}

        {!isLoading && !isError && (data?.length ?? 0) === 0 && (
          <div className="mt-10 border border-bone/10 px-6 py-14 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
              No orders yet
            </p>
            <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-silver/60">
              Orders placed with the email you signed in with will appear here, with
              delivery updates as they happen.
            </p>
            <Link
              to="/signature"
              className="pride-glow mt-8 inline-flex min-h-12 items-center justify-center bg-bone px-8 font-mono text-[12px] uppercase tracking-[0.2em] text-ink"
            >
              See the collection
            </Link>
          </div>
        )}

        <div className="mt-10 space-y-6">
          {data?.map((order) => (
            <article key={order.id} className="border border-bone/10 p-5 sm:p-7">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4">
                <h2 className="truncate font-mono text-[12px] uppercase tracking-[0.25em] text-bone">
                  Order {order.order_number}
                </h2>
                <time
                  dateTime={order.ordered_at}
                  className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40"
                >
                  {new Date(order.ordered_at).toLocaleDateString()}
                </time>
              </div>

              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-accent-gold">
                {statusLabel(order)}
              </p>

              <ul className="mt-5 space-y-3">
                {order.line_items.map((item, i) => (
                  <li
                    key={`${order.id}-${i}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-bone/5 pb-3 text-sm text-silver/75"
                  >
                    <span className="min-w-0">
                      <span className="block break-words">{item.title}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                        {item.size ? `Size ${item.size} · ` : ""}Qty {item.quantity}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-silver/70">
                      {money(item.price, order.currency)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                  Total
                </span>
                <span className="font-mono text-[12px] text-bone">
                  {money(order.total_price, order.currency)}
                </span>
              </div>

              {order.tracking.length > 0 && (
                <div className="mt-5 border-t border-bone/10 pt-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                    Tracking
                  </p>
                  <ul className="mt-2 space-y-2">
                    {order.tracking.map((t, i) => (
                      <li key={`${order.id}-t-${i}`} className="min-w-0 text-sm">
                        {t.url ? (
                          <a
                            href={t.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="break-words text-accent-gold underline-offset-4 hover:underline"
                          >
                            {t.company ?? "Carrier"} {t.number ?? ""}
                          </a>
                        ) : (
                          <span className="break-words text-silver/70">
                            {t.company ?? "Carrier"} {t.number ?? ""}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {order.shipping_address && (
                <div className="mt-5 border-t border-bone/10 pt-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver/40">
                    Shipping to
                  </p>
                  <p className="mt-2 break-words text-sm leading-relaxed text-silver/70">
                    {[
                      order.shipping_address["name"],
                      order.shipping_address["address1"],
                      order.shipping_address["address2"],
                      order.shipping_address["city"],
                      order.shipping_address["province"],
                      order.shipping_address["zip"],
                      order.shipping_address["country"],
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-6">
          <Link
            to="/member"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent-gold"
          >
            Your profile
          </Link>
          <Link
            to="/contact"
            className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/60 hover:text-accent-gold"
          >
            Question about an order?
          </Link>
        </div>
      </div>
    </Container>
  );
}
