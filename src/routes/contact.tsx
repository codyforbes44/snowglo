import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ContactForm } from "@/components/ContactForm";

const DESCRIPTION =
  "Contact SnowGlo for sizing help, order updates and returns, and read answers to the questions customers ask most.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & FAQ | SnowGlo" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Contact & FAQ | SnowGlo" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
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
    ],
  }),
  component: ContactPage,
});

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

function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-silver">
        Contact
      </p>
      <h1 className="mb-4 mt-4 font-display text-5xl italic">Talk to us</h1>
      <p className="mb-12 max-w-md text-sm text-silver/70">
        Sizing, fit, orders, returns — Jessica's team answers every message
        personally, within one business day.
      </p>

      <ContactForm />

      <section className="mt-24 border-t border-bone/10 pt-16">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-silver">
          FAQ
        </p>
        <h2 className="mb-10 mt-4 font-display text-4xl italic">
          Questions we hear most
        </h2>
        <div className="divide-y divide-bone/10 border-y border-bone/10">
          {FAQS.map((f) => (
            <FaqItem key={f.q} question={f.q} answer={f.a} />
          ))}
        </div>
      </section>
    </div>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-6 py-5 text-left"
      >
        <span className="text-sm uppercase tracking-wide">{question}</span>
        <span className="font-mono text-accent-gold">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <p className="max-w-2xl pb-6 text-sm leading-relaxed text-silver/70">
          {answer}
        </p>
      )}
    </div>
  );
}
