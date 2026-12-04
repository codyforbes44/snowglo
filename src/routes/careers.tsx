import { SITE_URL } from "@/lib/categories";
import { createFileRoute } from "@tanstack/react-router";

import { Container, PageHeading } from "@/components/Container";
import { ApplicationForm } from "@/components/ApplicationForm";

const DESCRIPTION =
  "SnowGlo is hiring a DM Setter. Flexible, remote work turning real conversations with warm leads into appointments. Apply in two minutes.";

const PERKS = [
  {
    icon: "📍",
    label: "Flexible / Remote",
    detail: "Work from wherever, on a schedule that fits your life.",
  },
  {
    icon: "📱",
    label: "Turn your screen time into a career",
    detail: "You already know how to hold a conversation online. Get paid for it.",
  },
  {
    icon: "💰",
    label: "Great earning potential",
    detail: "Your results drive your income. The better you connect, the more you earn.",
  },
];

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Now Hiring: DM Setter | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Now Hiring: DM Setter | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:image", content: `${SITE_URL}/og-image.jpg` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "JobPosting",
          title: "DM Setter",
          hiringOrganization: {
            "@type": "Organization",
            name: "SnowGlo",
            sameAs: `${SITE_URL}`,
          },
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: { "@type": "Country", name: "USA" },
          employmentType: "CONTRACTOR",
          description:
            "SnowGlo is looking for a driven, social-media-savvy individual to handle our DMs. Chat, build rapport, and set appointments with warm leads. Zero cold calling, just real conversations.",
          directApply: true,
        }),
      },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/careers` }],
  }),
  component: CareersPage,
});

function CareersPage() {
  return (
    <Container className="py-12 sm:py-16">
      <PageHeading
        eyebrow="Now hiring"
        title="DM Setter for SnowGlo"
        intro="We are looking for a driven, social-media-savvy individual to handle our DMs. If you know how to chat, build rapport, and set appointments, we want to talk to you. Zero cold calling, just real conversations with warm leads."
      />

      <section aria-labelledby="perks-heading" className="mt-14">
        <h2 id="perks-heading" className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent-gold">
          The perks
        </h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-3">
          {PERKS.map((perk) => (
            <li key={perk.label} className="border border-bone/10 p-6">
              <span aria-hidden="true" className="text-xl">
                {perk.icon}
              </span>
              <p className="mt-3 font-display text-lg italic leading-snug">{perk.label}</p>
              <p className="mt-2 text-sm leading-relaxed text-silver/70">{perk.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="apply-heading" className="mt-16 max-w-2xl">
        <h2 id="apply-heading" className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
          Apply now
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-silver/70">
          Tell us who you are and where we can see you in action. Every application gets a
          read, and we reply within a few business days.
        </p>
        <div className="mt-8">
          <ApplicationForm />
        </div>
      </section>
    </Container>
  );
}
