import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Heart } from "lucide-react";

import { Container, PageHeading } from "@/components/Container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SHOP = "https://shopbotify.myshopify.com";

const AMOUNTS = [
  { label: "$5", variantId: "60167662240030" },
  { label: "$10", variantId: "60167662272798" },
  { label: "$25", variantId: "60167662305566" },
  { label: "$50", variantId: "60167662338334" },
  { label: "$100", variantId: "60167662371102" },
] as const;

export const Route = createFileRoute("/donate")({
  head: () => ({
    meta: [
      { title: "Support Our Work | SnowGlo" },
      {
        name: "description",
        content:
          "Your voluntary donation helps keep SnowGlo going. Choose an amount — every bit helps.",
      },
      { property: "og:title", content: "Support Our Work | SnowGlo" },
      {
        property: "og:description",
        content: "Your voluntary donation helps keep SnowGlo going. Every bit helps.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DonatePage,
});

function DonatePage() {
  const [selected, setSelected] = useState<(typeof AMOUNTS)[number]>(AMOUNTS[2]); // $25
  const [donating, setDonating] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const goToCheckout = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    window.top!.location.href = `${SHOP}/checkout`;
  };

  const handleDonate = () => {
    if (donating) return;
    setDonating(true);
    try {
      localStorage.setItem("snowglo-last-donation", selected.label.replace("$", ""));
    } catch {
      /* storage unavailable */
    }
    // Fallback: redirect even if the iframe load event never fires.
    timerRef.current = setTimeout(goToCheckout, 2500);
    if (iframeRef.current) {
      iframeRef.current.src = `${SHOP}/cart/add?id=${selected.variantId}&quantity=1`;
    }
  };

  return (
    <Container className="py-20 sm:py-28">
      <PageHeading
        eyebrow="Donate"
        title="Support Our Work"
        intro="Your voluntary donation helps keep SnowGlo going. Choose an amount below — every bit helps."
      />

      <div className="mt-12 max-w-2xl">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {AMOUNTS.map((amount) => {
            const active = amount.variantId === selected.variantId;
            return (
              <button
                key={amount.variantId}
                type="button"
                onClick={() => setSelected(amount)}
                aria-pressed={active}
                className={cn(
                  "min-h-14 border px-4 py-3 font-mono text-sm uppercase tracking-[0.15em] transition-colors",
                  active
                    ? "border-accent-gold bg-accent-gold/15 text-accent-gold"
                    : "border-bone/25 text-bone hover:border-accent-gold/60 hover:text-accent-gold",
                )}
              >
                {amount.label}
              </button>
            );
          })}
        </div>

        <Button
          onClick={handleDonate}
          disabled={donating}
          size="lg"
          className="mt-8 w-full min-h-12 bg-bone font-mono text-[12px] uppercase tracking-[0.2em] text-ink hover:bg-bone/90 sm:w-auto sm:px-12"
        >
          <Heart className="mr-2 h-4 w-4" aria-hidden="true" />
          {donating ? "Taking you to checkout…" : `Donate ${selected.label}`}
        </Button>

        <p className="mt-4 text-xs leading-relaxed text-silver/60">
          You'll be taken to our secure Shopify checkout to complete your donation.
        </p>
      </div>

      <iframe
        ref={iframeRef}
        title="Donation cart"
        onLoad={donating ? goToCheckout : undefined}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />
    </Container>
  );
}
