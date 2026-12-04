import { SITE_URL } from "@/lib/categories";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Container } from "@/components/Container";
import { PageHero } from "@/components/PageHero";
import heroImage from "@/assets/hero-help.jpg";
import { Bullets, Prose, Section } from "@/components/Prose";

const DESCRIPTION =
  "SnowGlo returns and exchanges: what can be returned, hygiene rules, timeframes and how refunds are issued.";

export const Route = createFileRoute("/returns")({
  head: () => ({
    meta: [
      { title: "Returns & Exchanges | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Returns & Exchanges | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/returns` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/returns` }],
  }),
  component: ReturnsPage,
});

function ReturnsPage() {
  return (
    <>
      <PageHero
        image={heroImage}
      eyebrow="Returns"
      title="If it isn't right, send it back"
      intro="Intimates come with hygiene rules, so please read this before trying anything on."
      />
      <Container className="py-12 sm:py-16">

      <Prose>
        <Section title="The window">
          <p>
            You have 14 days from delivery to request a return. Once approved,
            the parcel needs to be posted back within a further 14 days.
          </p>
        </Section>

        <Section title="What we can accept">
          <Bullets
            items={[
              "Unworn, unwashed items in original condition.",
              "Hygiene seals and liners still attached and intact.",
              "All tags attached and original packaging included.",
              "Try pieces on over your own underwear — this keeps them returnable.",
            ]}
          />
        </Section>

        <Section title="What we can't accept">
          <Bullets
            items={[
              "Anything with the hygiene seal removed or broken.",
              "Panties and swimwear bottoms without the protective liner in place.",
              "Worn, washed, scented or visibly used items.",
              "Sale or clearance pieces marked final sale.",
              "Items returned without a return request.",
            ]}
          />
          <p>
            This isn't us being difficult — health regulations for intimate
            apparel don't allow resale once a seal is broken.
          </p>
        </Section>

        <Section title="Exchanges">
          <p>
            The fastest way to change a size is to return the original for a
            refund and place a new order, so the size you want isn't sold out
            while your parcel is in transit. If you'd rather we hold a size for
            you, message us before posting.
          </p>
        </Section>

        <Section title="Refunds">
          <p>
            Refunds go back to the original payment method within 5 business
            days of your return arriving and passing inspection. Your bank may
            take a few days more to show it.
          </p>
          <p>
            Original shipping is refunded only if the item arrived faulty or we
            sent the wrong thing. Return postage is yours otherwise.
          </p>
        </Section>

        <Section title="Faulty or wrong item">
          <p>
            Message us within 48 hours of delivery with your order number and a
            photo. We'll cover return postage and either replace the piece or
            refund it in full — your choice.
          </p>
        </Section>

        <Section title="Start a return">
          <p className="flex flex-wrap gap-4">
            <Link
              to="/contact"
              className="inline-flex min-h-12 items-center bg-bone px-6 font-mono pride-glow text-[12px] uppercase tracking-[0.2em] text-ink"
            >
              Contact us
            </Link>
            <Link
              to="/shipping"
              className="inline-flex min-h-12 items-center border border-bone/25 px-6 font-mono text-[12px] uppercase tracking-[0.2em] text-bone hover:border-accent-gold hover:text-accent-gold"
            >
              Delivery info
            </Link>
          </p>
        </Section>
      </Prose>
      </Container>
    </>
  );
}
