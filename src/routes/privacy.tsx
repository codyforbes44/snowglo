import { SITE_URL } from "@/lib/categories";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Container, PageHeading } from "@/components/Container";
import { Bullets, Prose, Section } from "@/components/Prose";

const DESCRIPTION =
  "How SnowGlo collects, uses and protects your personal information, and the choices you have over it.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Privacy Policy | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: `${SITE_URL}/privacy` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/privacy` }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <Container className="py-12 sm:py-16">
      <PageHeading
        eyebrow="Legal"
        title="Privacy policy"
        intro="Discretion is the point of this shop, so we collect as little as possible and never sell it."
      />

      <Prose>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver/50">
          Last updated: February 2026
        </p>

        <Section title="What we collect">
          <Bullets
            items={[
              "Order details — name, delivery address, email and what you bought.",
              "Contact messages — the name, email and message you send us.",
              "Newsletter sign-ups — your email address only.",
              "Basic site analytics — pages viewed and device type, in aggregate.",
            ]}
          />
          <p>
            We never see or store your full card number. Payments are handled by
            our payment processor.
          </p>
        </Section>

        <Section title="Why we use it">
          <Bullets
            items={[
              "To pack, ship and track your order.",
              "To answer the questions you send us.",
              "To send our newsletter, only if you asked for it.",
              "To keep the site working and spot fraud.",
            ]}
          />
        </Section>

        <Section title="Who we share it with">
          <p>
            Only the services required to run the shop: our payment processor,
            our shipping carrier, and our email and hosting providers. They may
            only use your data to perform that service. We never sell or rent
            your information, and we never share your purchase history with
            advertisers.
          </p>
        </Section>

        <Section title="How long we keep it">
          <p>
            Order records are kept as long as tax and accounting rules require.
            Contact messages are kept for up to 24 months. Newsletter details
            are kept until you unsubscribe.
          </p>
        </Section>

        <Section title="Your choices">
          <Bullets
            items={[
              "Unsubscribe from any newsletter using the link in the email.",
              "Ask for a copy of the data we hold about you.",
              "Ask us to correct or delete your data, where we're not legally required to keep it.",
            ]}
          />
          <p>
            Email{" "}
            <a
              href="mailto:jessica@snowglo.me"
              className="text-accent-gold underline underline-offset-4"
            >
              jessica@snowglo.me
            </a>{" "}
            or use the{" "}
            <Link to="/contact" className="text-accent-gold underline underline-offset-4">
              contact form
            </Link>
            .
          </p>
        </Section>

        <Section title="Cookies">
          <p>
            We use only the cookies needed to keep your bag and session working,
            plus privacy-respecting analytics. Blocking cookies in your browser
            may stop the bag from remembering your items.
          </p>
        </Section>

        <Section title="Age">
          <p>
            This site is intended for adults. You must be 18 or older to order.
          </p>
        </Section>
      </Prose>
    </Container>
  );
}
