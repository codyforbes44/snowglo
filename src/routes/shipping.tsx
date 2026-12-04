import { SITE_URL } from "@/lib/categories";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import heroImage from "@/assets/hero-help.jpg";
import { Bullets, Prose, Section } from "@/components/Prose";

const DESCRIPTION =
  "How SnowGlo ships: plain discreet packaging, dispatch times, delivery estimates and how to track your order.";

export const Route = createFileRoute("/shipping")({
  head: () => ({
    meta: [
      { title: "Discreet Delivery & Shipping | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Discreet Delivery & Shipping | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/shipping` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/shipping` }],
  }),
  component: ShippingPage,
});

function ShippingPage() {
  return (
    <>
      <PageHero
        image={heroImage}
      eyebrow="Delivery"
      title="Discreet delivery, every order"
      intro="Nothing on the outside of your parcel says what's inside. No branding, no product names, no hints."
      />
      <Container className="py-12 sm:py-16">

      <Prose>
        <Section title="How your parcel arrives">
          <Bullets
            items={[
              "Plain, unmarked outer packaging with no logos or imagery.",
              "The sender name on the label is neutral — never the product or collection name.",
              "Your card statement shows a neutral descriptor, not a lingerie brand.",
              "Items are wrapped in tissue inside a sealed inner pouch.",
              "No invoice with prices is included in the box; your receipt is emailed.",
            ]}
          />
        </Section>

        <Section title="Dispatch times">
          <p>
            Orders placed before 2pm on a business day are packed and dispatched
            the same day. Orders placed after that, or at weekends and on public
            holidays, go out the next business day.
          </p>
          <p>
            You'll get a confirmation email the moment your order is placed, and
            a second email with tracking as soon as the parcel leaves us.
          </p>
        </Section>

        <Section title="Delivery estimates">
          <Bullets
            items={[
              "Standard delivery — 3 to 5 business days after dispatch.",
              "Express delivery — 1 to 2 business days after dispatch.",
              "International — 7 to 14 business days, depending on customs.",
            ]}
          />
          <p>
            Estimates start from dispatch, not from the time you order, and can
            run longer during holiday periods.
          </p>
        </Section>

        <Section title="Tracking your order">
          <p>
            Every dispatched order gets a tracking link by email. Open that link
            to see the carrier's live status — it's the same information we see.
          </p>
          <p>
            If your tracking hasn't updated in more than three business days, or
            you never received the dispatch email, contact us with your order
            number and we'll chase the carrier for you.
          </p>
          <p>
            <Link
              to="/contact"
              className="inline-flex min-h-12 items-center border border-bone/25 px-6 font-mono text-[12px] uppercase tracking-[0.2em] text-bone hover:border-accent-gold hover:text-accent-gold"
            >
              Ask about an order
            </Link>
          </p>
        </Section>

        <Section title="Returns">
          <p>
            Unworn items with hygiene seals intact can be returned within 14
            days. Full details are on the{" "}
            <Link to="/returns" className="text-accent-gold underline underline-offset-4">
              returns page
            </Link>
            .
          </p>
        </Section>
      </Prose>
      </Container>
    </>
  );
}
