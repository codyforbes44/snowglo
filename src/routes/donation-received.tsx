import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";

import { Container } from "@/components/Container";
import { SITE_URL } from "@/lib/categories";

const TITLE = "Thank you for your donation | SnowGlo";
const DESCRIPTION = "Your donation to SnowGlo has been received. Thank you for supporting our work.";
const VALID = ["5", "10", "25", "50", "100"];

export const Route = createFileRoute("/donation-received")({
  validateSearch: (s: Record<string, unknown>) => {
    const a = s["amount"] == null ? undefined : String(s["amount"]);
    return { amount: a && VALID.includes(a) ? a : undefined };
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/donation-received` },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/donation-received` }],
  }),
  component: DonationReceivedPage,
});

function DonationReceivedPage() {
  const { amount: fromUrl } = Route.useSearch();
  const [amount, setAmount] = useState<string | undefined>(fromUrl);

  useEffect(() => {
    if (fromUrl) return;
    const saved = localStorage.getItem("snowglo-last-donation");
    if (saved && VALID.includes(saved)) setAmount(saved);
  }, [fromUrl]);

  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <p className="pride-text font-mono text-[11px] uppercase tracking-[0.35em] text-accent-gold">
          Donation received
        </p>
        <h1 className="mt-4 text-3xl leading-tight sm:text-5xl">Thank you. Truly.</h1>

        <div className="mt-8 flex items-center gap-4 border border-accent-gold/40 bg-accent-gold/10 p-6">
          <Heart className="h-6 w-6 text-accent-gold" aria-hidden="true" />
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-silver/70">
              Your contribution
            </p>
            <p className="mt-1 text-2xl text-bone">
              {amount ? `$${amount}` : "Every bit helps"}
            </p>
          </div>
        </div>

        <p className="mt-8 text-silver/70">
          Your donation helps keep SnowGlo going. A receipt has been emailed to you by our
          payment provider — check spam if it hasn't arrived within a few minutes.
        </p>

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/signature"
            className="flex min-h-12 items-center justify-center bg-bone px-6 font-mono text-[12px] uppercase tracking-[0.2em] text-ink"
          >
            Shop the collection
          </Link>
          <Link
            to="/contact"
            className="flex min-h-12 items-center justify-center border border-bone/20 px-6 font-mono text-[12px] uppercase tracking-[0.2em] text-silver transition-colors hover:border-accent-gold hover:text-accent-gold"
          >
            Contact us
          </Link>
        </div>
      </div>
    </Container>
  );
}
