import { SITE_URL } from "@/lib/categories";
import { createFileRoute } from "@tanstack/react-router";

import { Container, PageHeading } from "@/components/Container";
import { ContactForm } from "@/components/ContactForm";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const DESCRIPTION =
  "Contact SnowGlo for sizing help, order updates and returns, and read answers to the questions customers ask most.";

const FAQS = [
  {
    q: "How discreet is delivery?",
    a: "Every order ships in plain, unmarked packaging with a neutral sender name on the label. Nothing on the outside indicates what is inside.",
  },
  {
    q: "How do I choose the right size?",
    a: "Each product page lists the measurements for that piece. If you are between sizes in a stretch style, size down; in structured styles with boning or clasps, size up. Send us your measurements and we will recommend a size.",
  },
  {
    q: "Can I return or exchange an item?",
    a: "Unworn items with hygiene liners and tags intact can be returned within 14 days of delivery. For hygiene reasons, hosiery and bodysuits worn without the liner in place cannot be returned.",
  },
  {
    q: "When will my order arrive?",
    a: "Orders placed before 2pm ship the same business day. Standard delivery takes 3 to 5 business days; express takes 1 to 2. You will receive tracking by email as soon as your parcel leaves us.",
  },
  {
    q: "How should I care for these pieces?",
    a: "Hand wash in cool water with a gentle detergent and lay flat to dry. Avoid the machine, the dryer, and fabric softener, all of which break down lace and elastic.",
  },
  {
    q: "How quickly do you reply?",
    a: "We answer messages within one business day, Monday to Friday. Order questions sent over the weekend are answered first thing Monday.",
  },
];

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & FAQ | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Contact & FAQ | SnowGlo" },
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
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
      { property: "og:url", content: `${SITE_URL}/contact` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/contact` }],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <Container className="py-12 sm:py-16">
      <PageHeading
        eyebrow="Contact"
        title="Talk to us"
        intro="Sizing, fit, orders, returns — Jessica's team answers every message personally, within one business day."
      />

      <div className="mt-12 grid gap-16 lg:grid-cols-2 lg:gap-20">
        <div>
          <ContactForm />

          <div className="mt-10 border-t border-bone/10 pt-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
              Prefer email?
            </p>
            <p className="mt-3 text-sm leading-relaxed text-silver/70">
              Write to{" "}
              <a
                href="mailto:jessica@snowglo.me"
                className="pride-underline text-bone hover:text-accent-gold"
              >
                jessica@snowglo.me
              </a>
              . Replies come from a real person, Monday to Friday.
            </p>
          </div>
        </div>


        <section aria-labelledby="faq-heading">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
            FAQ
          </p>
          <h2 id="faq-heading" className="mb-6 mt-4 font-display text-3xl italic">
            Questions we hear most
          </h2>
          <Accordion type="single" collapsible className="border-t border-bone/10">
            {FAQS.map((f) => (
              <AccordionItem key={f.q} value={f.q} className="border-bone/10">
                <AccordionTrigger className="text-left text-sm uppercase tracking-wide hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-silver/70">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </div>
    </Container>
  );
}
