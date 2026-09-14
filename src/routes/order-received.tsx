import { createFileRoute, Link } from "@tanstack/react-router";

import { Container } from "@/components/Container";

const TITLE = "Thank you — order received | SnowGlo";
const DESCRIPTION =
  "Your SnowGlo order is confirmed. Here's what happens next, how your parcel is packed and where to reach us.";

export const Route = createFileRoute("/order-received")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderReceivedPage,
});

const STEPS = [
  {
    title: "A confirmation is on its way",
    body: "Shopify emails your receipt and order number straight away. Check spam if it hasn't landed within a few minutes.",
  },
  {
    title: "We pack it discreetly",
    body: "Plain outer packaging, no branding, no product names on the label. Nothing on your statement says what you bought.",
  },
  {
    title: "Tracking follows",
    body: "You'll get a second email with tracking the moment the parcel is handed over.",
  },
] as const;

function OrderReceivedPage() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <p className="pride-text font-mono text-[11px] uppercase tracking-[0.35em] text-accent-gold">
          Order received
        </p>
        <h1 className="mt-4 text-3xl leading-tight sm:text-5xl">
          Thank you. It's ours to take care of now.
        </h1>
        <p className="mt-5 text-silver/70">
          Your order is confirmed with our payment provider and has dropped into
          the SnowGlo workroom. Jessica sees every single one.
        </p>

        <div className="pride-rule my-10 h-px w-full" aria-hidden="true" />

        <ol className="flex flex-col gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="mt-1 font-mono text-[11px] tracking-[0.25em] text-accent-gold"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <h2 className="font-mono text-[12px] uppercase tracking-[0.25em] text-bone">
                  {s.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-silver/70">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/orders"
            className="flex min-h-12 items-center justify-center bg-bone px-6 font-mono text-[12px] uppercase tracking-[0.2em] text-ink"
          >
            View my orders
          </Link>
          <Link
            to="/signature"
            className="flex min-h-12 items-center justify-center border border-bone/20 px-6 font-mono text-[12px] uppercase tracking-[0.2em] text-silver transition-colors hover:border-accent-gold hover:text-accent-gold"
          >
            Back to the collection
          </Link>
        </div>

        <p className="mt-8 text-sm text-silver/60">
          Something not right?{" "}
          <Link to="/contact" className="text-accent-gold underline-offset-4 hover:underline">
            Message us
          </Link>{" "}
          with your order number and we'll sort it.
        </p>
      </div>
    </Container>
  );
}
