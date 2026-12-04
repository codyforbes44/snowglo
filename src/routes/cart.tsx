import { createFileRoute, Link } from "@tanstack/react-router";

import { CartCheckout, CartLineItems } from "@/components/CartContents";
import { Container, PageHeading } from "@/components/Container";
import { SITE_URL } from "@/lib/categories";

const DESCRIPTION = "Review your SnowGlo bag, adjust quantities and continue to secure checkout.";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Bag | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Your Bag | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/cart` },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/cart` }],
  }),
  component: CartPage,
});

function CartPage() {
  return (
    <Container className="py-12 sm:py-16">
      <PageHeading
        eyebrow="Shopping bag"
        title="Your bag"
        intro="Review your pieces, then check out securely with Shopify."
      />
      <div className="mx-auto mt-10 max-w-2xl">
        <CartLineItems
          emptyAction={
            <Link
              to="/signature"
              className="inline-block min-h-11 border border-bone/20 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] text-accent-gold"
            >
              Shop the collection
            </Link>
          }
        />
        <CartCheckout />
      </div>
    </Container>
  );
}
