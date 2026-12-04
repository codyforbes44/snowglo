import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Container, PageHeading } from "@/components/Container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { storefrontApiRequest } from "@/lib/shopify";
import { SITE_URL } from "@/lib/categories";

const AMOUNTS = [
  { label: "$5", variantId: "60167662240030" },
  { label: "$10", variantId: "60167662272798" },
  { label: "$25", variantId: "60167662305566" },
  { label: "$50", variantId: "60167662338334" },
  { label: "$100", variantId: "60167662371102" },
] as const;

const DONATION_CART_CREATE = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart { id checkoutUrl }
      userErrors { field message }
    }
  }
`;

function formatCheckoutUrl(checkoutUrl: string): string {
  try {
    const url = new URL(checkoutUrl);
    url.searchParams.set("channel", "online_store");
    return url.toString();
  } catch {
    return checkoutUrl;
  }
}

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
      { property: "og:url", content: `${SITE_URL}/donate` },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/donate` }],
  }),
  component: DonatePage,
});

function DonatePage() {
  const [selected, setSelected] = useState<(typeof AMOUNTS)[number]>(AMOUNTS[2]); // $25
  const [donating, setDonating] = useState(false);

  const handleDonate = async () => {
    if (donating) return;
    setDonating(true);
    try {
      localStorage.setItem("snowglo-last-donation", selected.label.replace("$", ""));
    } catch {
      /* storage unavailable */
    }

    // Open the tab synchronously so popup blockers treat it as a user gesture;
    // we navigate it to checkout once the cart is created.
    const checkoutTab = window.open("", "_blank");

    try {
      const data = await storefrontApiRequest(DONATION_CART_CREATE, {
        input: {
          lines: [
            {
              quantity: 1,
              merchandiseId: `gid://shopify/ProductVariant/${selected.variantId}`,
            },
          ],
        },
      });

      const userErrors: Array<{ message: string }> =
        data?.data?.cartCreate?.userErrors ?? [];
      const checkoutUrl: string | undefined = data?.data?.cartCreate?.cart?.checkoutUrl;

      if (userErrors.length > 0 || !checkoutUrl) {
        console.error("Donation cart creation failed:", userErrors);
        checkoutTab?.close();
        toast.error("We couldn't start checkout", {
          description: "Please try again in a moment.",
        });
        setDonating(false);
        return;
      }

      if (checkoutTab) {
        checkoutTab.location.href = formatCheckoutUrl(checkoutUrl);
      } else {
        window.open(formatCheckoutUrl(checkoutUrl), "_blank");
      }
      setDonating(false);
    } catch (error) {
      console.error("Donation failed:", error);
      checkoutTab?.close();
      toast.error("We couldn't start checkout", {
        description: "Please try again in a moment.",
      });
      setDonating(false);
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
          {donating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Taking you to checkout…
            </>
          ) : (
            <>
              <Heart className="mr-2 h-4 w-4" aria-hidden="true" />
              Donate {selected.label}
            </>
          )}
        </Button>

        <p className="mt-4 text-xs leading-relaxed text-silver/60">
          You'll be taken to our secure Shopify checkout to complete your donation.
        </p>
      </div>
    </Container>
  );
}
