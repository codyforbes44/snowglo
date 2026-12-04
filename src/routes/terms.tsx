import { SITE_URL } from "@/lib/categories";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Container, PageHeading } from "@/components/Container";
import { Prose, Section } from "@/components/Prose";

const DESCRIPTION =
  "The terms that apply when you browse or order from SnowGlo, including pricing, orders, and liability.";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Terms of Service | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/terms` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/terms` }],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <Container className="py-12 sm:py-16">
      <PageHeading
        eyebrow="Legal"
        title="Terms of service"
        intro="The short version: order in good faith, we'll ship in good faith, and treat the site fairly."
      />

      <Prose>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/50">
          Last updated: February 2026
        </p>

        <Section title="Using this site">
          <p>
            By browsing or ordering from SnowGlo you agree to these terms. You
            must be at least 18 years old to place an order. Don't attempt to
            copy, scrape, disrupt or resell any part of the site.
          </p>
        </Section>

        <Section title="Products and imagery">
          <p>
            We photograph and describe every piece as accurately as we can.
            Screens vary, so colours may differ slightly from what you see.
            Measurements are given as a guide — see the{" "}
            <Link to="/size-guide" className="text-accent-gold underline underline-offset-4">
              size guide
            </Link>
            .
          </p>
        </Section>

        <Section title="Orders and pricing">
          <p>
            Placing an order is an offer to buy. We accept it when we send your
            dispatch confirmation. If an item turns out to be unavailable, or a
            price or description is obviously wrong, we may cancel the order and
            refund you in full.
          </p>
          <p>
            Prices are shown in the currency at checkout and may change without
            notice. Duties and import taxes on international orders are the
            customer's responsibility.
          </p>
        </Section>

        <Section title="Delivery, returns and refunds">
          <p>
            Delivery estimates are estimates, not guarantees. Returns are
            governed by our{" "}
            <Link to="/returns" className="text-accent-gold underline underline-offset-4">
              returns policy
            </Link>
            , which forms part of these terms — note the hygiene rules for
            intimate apparel.
          </p>
        </Section>

        <Section title="Intellectual property">
          <p>
            The SnowGlo name, site design, copy and photography belong to
            SnowGlo and may not be reproduced without written permission.
          </p>
        </Section>

        <Section title="Liability">
          <p>
            To the fullest extent allowed by law, SnowGlo is not liable for
            indirect or consequential loss arising from use of the site or our
            products. Nothing here limits rights you have under consumer law.
          </p>
        </Section>

        <Section title="Changes and contact">
          <p>
            We may update these terms; the version in force is the one published
            here when you order. Questions go to{" "}
            <a
              href="mailto:jessica@snowglo.me"
              className="text-accent-gold underline underline-offset-4"
            >
              jessica@snowglo.me
            </a>
            .
          </p>
        </Section>
      </Prose>
    </Container>
  );
}
